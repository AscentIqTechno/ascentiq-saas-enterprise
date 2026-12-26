import { Router } from "express";
import { verifyAuth } from "../../middleware/auth.js";
import { resolveTenant } from "../../middleware/tenantResolver.js";
import { requireTenantRole } from "../../middleware/requireTenantRole.js";
import { Tenant } from "../../models/core/Tenant.js";
import { encryptSecret, decryptSecret } from "../../utils/secretCrypto.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import pkg from "cloudinary";
const { v2: cloudinaryV2 } = pkg;
import SftpClient from "ssh2-sftp-client";

function parseSmtpUrl(url) {
  if (!url || typeof url !== 'string') return { host: '', port: 587, secure: false, username: '' };
  try {
    const u = new URL(url);
    const secure = u.protocol === 'smtps:' || u.port === '465';
    return {
      host: u.hostname,
      port: Number(u.port) || (secure ? 465 : 587),
      secure,
      username: decodeURIComponent(u.username || ''),
    };
  } catch {
    return { host: url, port: 587, secure: false, username: '' };
  }
}


const router = Router();

router.get("/tenants/current/integrations", verifyAuth, resolveTenant, asyncHandler(async (req, res) => {
  const t = req.tenant;
  const i = t.integrations || {};
  const smtp = i.smtp || { mode: "platform" };
  const sftp = i.sftp || { mode: "platform" };
  const storage = i.storage || { mode: "platform" };
  return ok(res, {
    name: t.name,
    slug: t.slug,
    branding: { logoUrl: t.branding?.logoUrl || "", primaryColor: t.branding?.primaryColor || "#22C79A", font: t.branding?.font || "Inter" },

    smtp: {
      ...smtp,
      url: smtp.mode === "own" && smtp.url ? "***SAVED***" : smtp.url,
      ...(smtp.mode === "own" && smtp.url ? parseSmtpUrl(smtp.url) : { host: '', port: 587, secure: false, username: smtp.fromEmail || '' }),
    },
    sftp: { ...sftp, passwordOrKey: sftp.mode === "own" && sftp.passwordOrKey ? "***SAVED***" : sftp.passwordOrKey },
    storage: { ...storage, apiSecret: storage.mode === "own" && storage.apiSecret ? "***SAVED***" : storage.apiSecret },
  });
}));

router.patch("/tenants/current/integrations", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { smtp, sftp, storage } = req.body || {};
  const cur = req.tenant.integrations || {};
  const curSmtp = cur.smtp || { mode: "platform" };
  const curSftp = cur.sftp || { mode: "platform" };
  const curStorage = cur.storage || { mode: "platform" };

  if (curSmtp.mode === "own" && smtp?.mode === "platform") return fail(res, "SMTP mode is locked to own once saved", 403);
  if (curSftp.mode === "own" && sftp?.mode === "platform") return fail(res, "SFTP mode is locked to own once saved", 403);
  if (curStorage.mode === "own" && storage?.mode === "platform") return fail(res, "Storage mode is locked to own once saved", 403);

  const next = { smtp: { ...curSmtp }, sftp: { ...curSftp }, storage: { ...curStorage } };

  if (smtp) {
    if (smtp.mode === "own") {
      let url = smtp.url && smtp.url !== "***SAVED***" ? smtp.url : curSmtp.url;
      // If UI sends host/port/username/password separately, build the smtp:// URL
      if ((!url || !/^smtps?:\/\//i.test(url)) && smtp.host && smtp.username && smtp.password) {
        const secure = smtp.secure || smtp.port === 465;
        const scheme = secure ? "smtps" : "smtp";
        url = `${scheme}://${encodeURIComponent(smtp.username)}:${encodeURIComponent(smtp.password)}@${smtp.host}:${smtp.port || 587}`;
      }
      if (!url || !smtp.fromEmail) return fail(res, "SMTP url and fromEmail required", 400);
      next.smtp = { mode: "own", url, fromEmail: smtp.fromEmail, fromName: smtp.fromName || "" };
    } else if (smtp.mode === "platform") next.smtp = { ...curSmtp, mode: "platform" };
  }

  if (sftp) {
    if (sftp.mode === "own") {
      const pass = sftp.passwordOrKey && sftp.passwordOrKey !== "***SAVED***" ? encryptSecret(sftp.passwordOrKey) : curSftp.passwordOrKey;
      if (!sftp.host || !sftp.port || !sftp.username || !pass) return fail(res, "SFTP host, port, username, passwordOrKey required", 400);
      next.sftp = { mode: "own", host: sftp.host, port: Number(sftp.port), username: sftp.username, passwordOrKey: pass };
    } else if (sftp.mode === "platform") next.sftp = { ...curSftp, mode: "platform" };
  }

  if (storage) {
    if (storage.mode === "own") {
      const secret = storage.apiSecret && storage.apiSecret !== "***SAVED***" ? encryptSecret(storage.apiSecret) : curStorage.apiSecret;
      if (!storage.provider || !storage.apiKey) return fail(res, "Storage provider and apiKey required", 400);
      next.storage = { mode: "own", provider: storage.provider, cloudName: storage.cloudName || "", apiKey: storage.apiKey, apiSecret: secret || "", folder: storage.folder || "" };
    } else if (storage.mode === "platform") next.storage = { ...curStorage, mode: "platform" };
  }

  req.tenant.integrations = next;
  await req.tenant.save();
  return ok(res, { integrations: {
    smtp: { ...next.smtp, url: next.smtp.mode === "own" ? "***SAVED***" : next.smtp.url },
    sftp: { ...next.sftp, passwordOrKey: next.sftp.mode === "own" ? "***SAVED***" : next.sftp.passwordOrKey },
    storage: { ...next.storage, apiSecret: next.storage.mode === "own" ? "***SAVED***" : next.storage.apiSecret },
  } }, "Saved");
}));


router.post("/tenants/current/integrations/sftp/test", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { host, port, username, passwordOrKey } = req.body || {};
  if (!host || !port || !username || !passwordOrKey) return fail(res, "host, port, username, passwordOrKey required", 400);
  const client = new SftpClient();
  try {
    await client.connect({ host, port: Number(port), username, password: passwordOrKey, readyTimeout: 3000 });
    const root = await client.list("/");
    await client.end();
    return ok(res, { ok: true, rootFiles: root.map(f => f.name).slice(0, 5) }, "SFTP connected");
  } catch (e) {
    try { await client.end(); } catch {}
    const msg = (e.message || "").toLowerCase().includes("timed out") ? "SFTP timeout — check host, port (default 22), and that SSH is enabled" : (e.message || "SFTP failed"); return fail(res, msg, 400);
  }
}));

router.post("/tenants/current/integrations/storage/test", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { provider, cloudName, apiKey, apiSecret } = req.body || {};
  if (!provider) return fail(res, "provider required", 400);
  if (provider === "local") return ok(res, { ok: true }, "Local storage OK");
  if (provider === "cloudinary") {
    if (!cloudName || !apiKey || !apiSecret) return fail(res, "cloudName, apiKey, apiSecret required", 400);
    try {
      cloudinaryV2.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
      const r = await cloudinaryV2.api.ping();
      return ok(res, { ok: true, status: r.status }, "Cloudinary connected");
    } catch (e) {
      return fail(res, "Cloudinary connection failed: " + (e.message || e.error?.message || "unknown"), 400);
    }
  }
  if (provider === "s3") {
    return fail(res, "S3 test not implemented yet — provider coming soon", 400);
  }
  return fail(res, "Unknown provider: " + provider, 400);
}));


router.post("/tenants/current/integrations/smtp/test", verifyAuth, resolveTenant, requireTenantRole("tenant_admin"), asyncHandler(async (req, res) => {
  const { host, port, secure, username, password } = req.body || {};
  if (!host || !port || !username || !password) return fail(res, "host, port, username, password required", 400);
  try {
    const nodemailer = (await import("nodemailer")).default;
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Boolean(secure),
      auth: { user: username, pass: password },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
    });
    await transporter.verify();
    return ok(res, { ok: true }, "SMTP connected");
  } catch (e) {
    return fail(res, "SMTP failed: " + (e.message || "unknown"), 400);
  }
}));

export default router;

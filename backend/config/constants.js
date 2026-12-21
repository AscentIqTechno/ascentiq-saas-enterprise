export const PLATFORM = { NAME:'AscentIQ', SHORT_NAME:'AscentIQ', TAGLINE:'Complete IT Hub Solution', DOMAIN:'ascentiqtechno.com' };

export const APP_SLUGS = { HRMS:'ascentiq-hrms', JIRA:'ascentiq-jira', FOLLOW:'ascentiq-follow', BUILDER:'builder' };
export const ALL_APP_SLUGS = Object.values(APP_SLUGS);

export const PLATFORM_ROLES = { MASTER:'ascentiq_master', USER:'user' };
export const ALL_PLATFORM_ROLES = Object.values(PLATFORM_ROLES);

export const TENANT_ROLES = { ADMIN:'tenant_admin', STAFF:'tenant_staff' };
export const ALL_TENANT_ROLES = Object.values(TENANT_ROLES);

export const APP_ROLES = {
  'ascentiq-hrms': ['hrms_admin','hrms_manager','hrms_employee'],
  'ascentiq-jira': ['jira_admin','jira_manager','jira_member'],
  'ascentiq-follow': ['follow_admin','follow_agent'],
  'builder': ['builder_owner','builder_editor'],
};

export const JWT_TYPES = { ACCESS:'access', REFRESH:'refresh', APP:'app' };

export const OTP_PURPOSES = {
  EMAIL_VERIFY:'email_verify',
  PASSWORD_RESET:'password_reset',
  LOGIN_2FA:'login_2fa',
  PHONE_VERIFY:'phone_verify',
};
export const ALL_OTP_PURPOSES = Object.values(OTP_PURPOSES);

export const SUBSCRIPTION_STATUS = { TRIALING:'trialing', ACTIVE:'active', PAST_DUE:'past_due', CANCELED:'canceled', EXPIRED:'expired', PAUSED:'paused' };
export const PLAN_INTERVALS = ['month','year','lifetime'];

export const PAYMENT_GATEWAYS = ['razorpay','stripe','paypal','manual'];
export const PAYMENT_STATUS = { CREATED:'created', AUTHORIZED:'authorized', CAPTURED:'captured', FAILED:'failed', REFUNDED:'refunded' };

export const AUDIT_ACTIONS = {
  USER_SIGNUP:'user.signup',
  USER_LOGIN:'user.login',
  USER_LOGOUT:'user.logout',
  USER_LOGIN_FAILED:'user.login_failed',
  USER_PASSWORD_RESET_REQUEST:'user.password_reset_request',
  USER_PASSWORD_RESET:'user.password_reset',
  USER_EMAIL_VERIFIED:'user.email_verified',
  USER_UPDATED:'user.updated',
  USER_DELETED:'user.deleted',
  OTP_SENT:'otp.sent',
  OTP_VERIFIED:'otp.verified',
  OTP_FAILED:'otp.failed',
  TENANT_CREATED:'tenant.created',
  TENANT_UPDATED:'tenant.updated',
  TENANT_APP_ACTIVATED:'tenant.app_activated',
  TENANT_APP_DEACTIVATED:'tenant.app_deactivated',
  TENANT_STAFF_INVITED:'tenant.staff_invited',
  SUBSCRIPTION_CREATED:'subscription.created',
  SUBSCRIPTION_CANCELED:'subscription.canceled',
  SUBSCRIPTION_RENEWED:'subscription.renewed',
  PAYMENT_CAPTURED:'payment.captured',
  PAYMENT_FAILED:'payment.failed',
  PAYMENT_REFUNDED:'payment.refunded',
  CMS_DRAFT_UPDATED:'cms.draft_updated',
  CMS_PUBLISHED:'cms.published',
  CMS_REVERTED:'cms.reverted',
};

export const CMS_KEYS = { HOMEPAGE:'homepage', THEME:'theme', PRICING:'pricing', ABOUT:'about', CONTACT:'contact', FOOTER:'footer' };
export const CMS_LOCALES = ['en','hi','zh','ja'];

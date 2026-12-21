import { Outlet } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import hrmsI18n from '../i18n';

export default function HRMSI18nLayout() {
  return (
    <I18nextProvider i18n={hrmsI18n}>
      <Outlet />
    </I18nextProvider>
  );
}

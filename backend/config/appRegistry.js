import { APP_SLUGS } from './constants.js';

export const APP_REGISTRY = {
  [APP_SLUGS.HRMS]: {
    slug: APP_SLUGS.HRMS,
    name: 'AscentIQ HRMS',
    shortName: 'HRMS',
    description: 'Manage employees, departments, and attendance.',
    icon: '👥',
    color: '#3B82F6',
    publicPath: '/app/hrms',
    adminPath: '/app/hrms/admin',
    status: 'live',
    roles: ['hrms_admin', 'hrms_manager', 'hrms_employee'],
    defaultRole: 'hrms_employee',
    sortOrder: 1,
  },
  [APP_SLUGS.JIRA]: {
    slug: APP_SLUGS.JIRA,
    name: 'AscentIQ Jira',
    shortName: 'Jira',
    description: 'Projects, issues, sprints, and team boards.',
    icon: '📋',
    color: '#8B5CF6',
    publicPath: '/app/jira',
    adminPath: '/app/jira/admin',
    status: 'live',
    roles: ['jira_admin', 'jira_manager', 'jira_member'],
    defaultRole: 'jira_member',
    sortOrder: 2,
  },
  [APP_SLUGS.FOLLOW]: {
    slug: APP_SLUGS.FOLLOW,
    name: 'AscentIQ Follow',
    shortName: 'Follow',
    description: 'CRM, leads, and follow-up management.',
    icon: '📊',
    color: '#F59E0B',
    publicPath: '/app/follow',
    adminPath: '/app/follow/admin',
    status: 'live',
    roles: ['follow_admin', 'follow_agent'],
    defaultRole: 'follow_agent',
    sortOrder: 3,
  },
  [APP_SLUGS.BUILDER]: {
    slug: APP_SLUGS.BUILDER,
    name: 'AscentIQ Builder',
    shortName: 'Builder',
    description: 'Build websites, portfolios, and landing pages.',
    icon: '🌐',
    color: '#22C79A',
    publicPath: '/app/builder',
    adminPath: '/app/builder/admin',
    status: 'live',
    roles: ['builder_owner', 'builder_editor'],
    defaultRole: 'builder_editor',
    sortOrder: 4,
  },
};

export const getAppMeta = (slug) => APP_REGISTRY[slug] || null;
export const getAllApps = () => Object.values(APP_REGISTRY).sort((a, b) => a.sortOrder - b.sortOrder);
export const appExists = (slug) => !!APP_REGISTRY[slug];

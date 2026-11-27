/** Main menu, used by the header (desktop + mobile) and the footer. */
export function mainNavigation(showProjects: boolean): { label: string; href: string }[] {
  return [
    { label: 'HOME', href: '/' },
    { label: 'DRY GOODS', href: '/dry-goods' },
    { label: 'WET GOODS', href: '/wet-goods' },
    // Only while "Show Projects page" is ON in the admin console
    ...(showProjects ? [{ label: 'PROJECTS', href: '/projects' }] : []),
    { label: 'CONTACT', href: '/contact' },
  ];
}

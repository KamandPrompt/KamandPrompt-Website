// Manual role reassignments — these members keep their existing photo/socials
// (pulled from wherever they currently appear, e.g. Core Member) but move to
// the roles below and are removed from their old listing.
export const ROLE_OVERRIDES = {
  Coordinator: ['Aman Gupta'],
  'Co coordinators': ['Arihant Kumar Jain', 'Priansh Yajnik', 'Priyansh Saha'],
  'Domain Leads': ['Vidyans Sankalp', 'Saksham Setia', 'Sachit Bansal', 'Divyansh Jindal'],
};

export const applyRoleOverrides = (teamData) => {
  const reassignedNames = new Set(
    Object.values(ROLE_OVERRIDES).flat().map((n) => n.toLowerCase())
  );

  // Find each reassigned member's existing data (image/socials) wherever it lives.
  const existingByName = new Map();
  teamData.roles.forEach((roleData) => {
    roleData.members.forEach((member) => {
      existingByName.set(member.name.toLowerCase(), member);
    });
  });

  // Strip reassigned members out of every role's current listing.
  let roles = teamData.roles.map((roleData) => ({
    ...roleData,
    members: roleData.members.filter(
      (member) => !reassignedNames.has(member.name.toLowerCase())
    ),
  }));

  // Re-add them under their new roles, keeping known photo/socials if found.
  Object.entries(ROLE_OVERRIDES).forEach(([role, names]) => {
    const members = names.map((name) => {
      const existing = existingByName.get(name.toLowerCase());
      return existing ? { ...existing, name } : { name, image: '', linkedin: '', instagram: '' };
    });

    const roleIndex = roles.findIndex((r) => r.role === role);
    if (roleIndex >= 0) {
      roles[roleIndex] = { ...roles[roleIndex], members };
    } else {
      roles = [...roles, { role, members }];
    }
  });

  return { ...teamData, roles };
};

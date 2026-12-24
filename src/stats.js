// Numbers counted from the live data, shared by the home page and the terminal

export const countMembers = (team) =>
  team.roles.reduce((total, { members }) => total + members.length, 0);

export const countGsocSelections = (gsoc) =>
  gsoc.years.reduce((total, { selections }) => total + selections.length, 0);

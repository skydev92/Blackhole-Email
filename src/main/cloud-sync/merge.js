export const merge = {
  firstWins: (_local, remote) => remote.fields,
  newest: (local, remote) => (local.at > remote.at ? local.fields : remote.fields)
};

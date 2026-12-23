/** 'stat-cards' -> 'Stat Cards'. Used for permission checkbox labels. */
export const formatPermission = (key: string): string =>
    key
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')

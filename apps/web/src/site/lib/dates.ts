/** One date format across the website (founder, 8 Dec 2026): "October 9, 2026". */
export const formatDate = (iso: string) => new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

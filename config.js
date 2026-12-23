// Everything the masjid may want to change is in this file.
export default {
  // true: blank details show as highlighted "to fill in" labels, so the masjid can see what is needed.
  // false: blank details are hidden. Switch to false if you launch before everything is in.
  showBlanks: true,

  // Details from the masjid
  phone: '',        // e.g. '01582 000000'
  email: '',        // e.g. 'info@farleyhillmasjid.com'
  womensSpace: '',  // e.g. 'Yes, use the side entrance'

  // Donations by bank transfer
  bank: { accountName: '', sortCode: '', accountNumber: '' },

  // Used when the feed does not list the Jummah times itself. 24-hour clock.
  jummah: ['12:30', '13:15', '13:45'],

  // Prayer times, updated by the luton-prayer-times-scraper.
  feed: 'https://raw.githubusercontent.com/tan-ahmed/luton-prayer-times-data/main/data/farley-hill-masjid.json',
};

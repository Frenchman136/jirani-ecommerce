const paths = {
  Categories: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  Groceries: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 14zM5 19l8-8',
  Fashion: 'M8 4L3 8l3 3 1-1v10h10V10l1 1 3-3-5-4-4 2-4-2z',
  Phones: 'M7 3h10v18H7zM11 18h2',
  Household: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',
  Repairs: 'M14 6a4 4 0 005 5l-9 9-4-4 9-9zM14 6l3-3',
  Cleaning: 'M4 11l8-7 8 7v9H4v-9zM10 20v-6h4v6',
  Laundry: 'M5 3h14v18H5zM12 17a4 4 0 100-8 4 4 0 000 8zM8 6h2',
  Home: 'M4 11l8-7 8 7v9H4v-9z',
  Pin: 'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  Cart: 'M3 4h2l2 11h11l2-8H7M9 20h.01M17 20h.01',
  Heart: 'M12 20S4 15 4 9.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15 12 20 12 20z',
  Help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 113.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
  Orders: 'M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 016 0v2',
  Sell: 'M12 5v14M5 12h14',
  Wallet: 'M4 7h16v12H4zM4 7l12-3v3M16 13h1',
  Search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.500-4.500',
  Shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6l8-3zM9 12l2 2 4-4',
  Release: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12.500l3 3 5-6',
  Ride: 'M7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM21 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM7 17h10M5 15l2.5-6H12l3.5 4H19l2 2',
  Briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  Account: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5',
}

export default function Icon({ name, size = 24, className = '' }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={paths[name] || paths.Orders} />
    </svg>
  )
}

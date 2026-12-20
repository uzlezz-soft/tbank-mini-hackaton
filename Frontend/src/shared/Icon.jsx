const paths = {
  heart: 'M12 21 3 12C-3 5 7 -1 12 6 17 -1 27 5 21 12Z',
  home: 'M3 10 12 2 21 10V21H15V14H9V21H3Z',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
  down: 'M6 9l6 6 6-6',
  right: 'M9 5l7 7-7 7',
  left: 'M15 5l-7 7 7 7',
  filter: 'M2 7h3m6 0h11M2 17h11m6 0h3M11 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  check: 'M4 12l5 5 11-11',
  plus: 'M4 12h16M12 4v16',
  close: 'M5 5l14 14M19 5 5 19',
  edit: 'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20ZM14 6l4 4',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  male: 'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M13 10l8-8m-7 0h7v7',
  female: 'M18 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 14v8m-4-4h8',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  health: 'M12 22 3 13Q-2 7 4 3q4-2 8 3 4-5 8-3 6 4 1 10ZM2 12h6l2-3 3 6 2-3h7',
  give: 'M15 11l-5-5C8 2 13 0 15 3c2-3 7-1 5 3ZM2 12h4v9H2ZM6 13h5l4 3h4q4-3 3 0l-7 5H6m5-5h4',
  inbox: 'M3 4h18v13H9l-5 4v-4H3ZM7 9h10M7 13h6',
  report: 'M5 2h10l4 4v16H5ZM9 17v-3m3 3v-7m3 7v-5',
  camera: 'M2 7h5l2-3h6l2 3h5v14H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
}

const paw = (
  <g stroke="none" fill="currentColor">
    <ellipse cx="3" cy="10" rx="2.5" ry="3.3" />
    <ellipse cx="8.6" cy="5.3" rx="2.7" ry="3.7" />
    <ellipse cx="15.4" cy="5.3" rx="2.7" ry="3.7" />
    <ellipse cx="21" cy="10" rx="2.5" ry="3.3" />
    <path d="M4 18C4 15 9 10 12 10S20 15 20 18C20 24 15 21 12 21S4 24 4 18" />
  </g>
)

export default function Icon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round">
      {name === 'paw' ? paw : <path d={paths[name]} />}
    </svg>
  )
}

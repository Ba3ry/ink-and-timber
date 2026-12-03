import React from 'react'
const paths = {
  brush:<><path d="m8 14 9-11 3 2-9 11zM9 14c-5-1-2 6-7 7 6 1 11-3 7-7Z"/><path d="m15 6 3 2"/></>,
  sound:<><path d="M3 10h4l5-4v12l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></>,
  mute:<><path d="M3 10h4l5-4v12l-5-4H3zM16 9l5 6m0-6-5 6"/></>,
  settings:<><path d="m9 3 1-1h4l1 3 3 1 2 1 1 3-2 2 1 3-2 3-3-1-2 3h-3l-1-3-3-1-2 1-2-3 2-3-1-2 2-4 3 1z" transform="translate(1 1) scale(.92)"/><circle cx="12" cy="12" r="3"/></>,
  book:<><path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/></>,
  close:<path d="m6 6 12 12M18 6 6 18"/>, chevron:<path d="m9 5 7 7-7 7"/>,
  reset:<><path d="M4 9a8 8 0 1 1 0 7M4 4v5h5"/></>,download:<><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></>,
  eye:<><path d="M2 12q10-14 20 0-10 14-20 0z"/><circle cx="12" cy="12" r="3"/></>,
  timer:<><circle cx="12" cy="13" r="8"/><path d="M10 2h4m-2 6v5l3 2"/></>,
  layers:<><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  check:<path d="m4 12 5 5L20 6"/>, grid:<><rect x="3" y="3" width="18" height="18"/><path d="M12 3v18M3 12h18"/></>
}
export function Icon({name,size=18}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>}
export function Seal({children='墨筑',outline=false,archaic=false}){return <span aria-hidden="true" className={'seal'+(outline?' outline':'')+(archaic?' archaic':'')}>{children}</span>}

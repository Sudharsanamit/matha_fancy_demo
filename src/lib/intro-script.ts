/** Runs before first paint: play the loader once per visit, on the home page, unless motion is reduced. */
export const introScript = `try{var d=document.documentElement;if(location.pathname==="/"&&!sessionStorage.getItem("mf-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play"}}catch(e){}`;


// Pre-paint theme script (SCRUM-114): stored lamp choice ("light" | "dark"),
// else the system preference. Inline and first in <body> so it runs before any
// content paints, which is what prevents a flash. Blocked storage falls back
// to the system setting.
export const themeScript = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.classList.toggle('dark',t==='dark');d.style.colorScheme=t})();`;

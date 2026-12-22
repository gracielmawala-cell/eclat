'use strict';
(() => { const token=location.hash.slice(1); if(/^(s[A-Za-z0-9_-]{16}|[23][A-Za-z0-9_-]{9,19999})$/.test(token)){const u=new URL('../',location.href);u.hash=token;if(token.startsWith('s'))u.search='?v=3';location.replace(u.href)} })();

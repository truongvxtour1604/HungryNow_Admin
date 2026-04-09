const IPV4 = import.meta.env.VITE_IPV4;

export const appInfors = {
  sizes: {
    WIDTH: window.innerWidth,
    HEIGHT: window.innerHeight,
  },
  BASE_URL: `http://${IPV4}:2502/api`,
};

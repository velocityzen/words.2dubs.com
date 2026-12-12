// Named colour themes a piece can use with `theme: <name>` at the top of its file.
// Each has a light and a dark side; leave a colour (or a whole side) out to keep the site default.
// Colours: ink (text), paper (background), muted (dates, notes), hit (accent).
export default {
  sepia: {
    light: { ink: "#2b1d0e", paper: "#f3e7d3", muted: "#7a6650", hit: "#b8321a" },
    dark: { ink: "#f3e7d3", paper: "#1c140b", muted: "#a08b70", hit: "#ff6a3d" },
  },
  signal: {
    light: { ink: "#000", paper: "#ffe600", muted: "#5c5300", hit: "#000" },
    dark: { ink: "#ffe600", paper: "#000", muted: "#a89a00", hit: "#ffe600" },
  },
};

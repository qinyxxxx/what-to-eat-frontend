import React, { useState } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import WishlistPage from "./pages/WishlistPage";
import VisitedPage from "./pages/VisitedPage";
import Header from "./components/Header";

function App() {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <Header />
      <Tabs value={tab} onChange={(e, val) => setTab(val)} centered>
        <Tab label="Wish List" />
        <Tab label="Visited List" />
      </Tabs>
      <Box sx={{ padding: 2 }}>
        {tab === 0 && <WishlistPage />}
        {tab === 1 && <VisitedPage />}
      </Box>
    </Box>
  );
}

export default App;
import { BrowserRouter, Routes as ReactRoutes, Route } from "react-router";

import Layout from "@/layout";
import Home from "@/pages/Home.tsx";

const Routes = () => {
  return (
    <BrowserRouter>
      <ReactRoutes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
        </Route>
      </ReactRoutes>
    </BrowserRouter>
  );
};

export default Routes;
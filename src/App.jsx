import { useLocation } from "react-router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AppRoutes from "./Routes/AppRoutes";

const App = () => {
  const location = useLocation();

  const hideFooterRoutes = ["/login", "/register"];
  const validRoutes = [
    "/",
    "/login",
    "/register",
    "/draft",
    "/collection",
    "/about",
  ];
  const isSquadView = location.pathname.startsWith("/squad/");

  const is404Page = !validRoutes.includes(location.pathname) && !isSquadView;
  const shouldHideFooter =
    hideFooterRoutes.includes(location.pathname) || is404Page;

  return (
    <div className="bg-[#000000] min-h-screen text-white font-sans antialiased flex flex-col justify-between">
      <div>
        <Navbar />
        <div className="flex-1">
          <AppRoutes />
        </div>
      </div>
      {!shouldHideFooter && <Footer />}
    </div>
  );
};

export default App;

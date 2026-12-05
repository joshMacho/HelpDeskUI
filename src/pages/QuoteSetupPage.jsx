import { Popover } from "antd";
import { Add, ArrowLeft } from "iconsax-reactjs";
import ProductTable from "../components/tables/ProductTable";
import { useState } from "react";
import ProductDrawer from "../components/drawers/ProductDrawer";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

export default function QuoteSetupPage() {
  const [productDrawer, setProductDrawer] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const closeDrawer = () => {
    setProductDrawer(false);
  };

  const onSuccess = () => {
    // close
    console.log("Successfull");
  };

  const goBack = () => {
    navigate("products");
  };

  const goTo = (path) => {
    navigate(path);
  };

  const showLocation = location.pathname !== "/settings/quote-setup/products";
  const coverSelected = location.pathname === "/settings/quote-setup/covers";
  const riskSelected = location.pathname === "/settings/quote-setup/risk";
  const usageSelected = location.pathname === "/settings/quote-setup/use";

  return (
    <div className="main-page">
      {productDrawer && (
        <ProductDrawer
          open={productDrawer}
          onClose={closeDrawer}
          onSuccess={onSuccess}
          isEdit={false}
          info={{}}
        />
      )}
      <div className="top-action-div xmargin">
        <div className="actions-div">
          {showLocation && (
            <button
              type="button"
              className="act-btn all-border btn-p-lg"
              onClick={goBack}
            >
              <ArrowLeft variant="Broken" className="icnax" size={20} />
              -Back
            </button>
          )}
          {!showLocation && (
            <Popover placement="top" content={`Add Product`}>
              <button
                className="act-btn all-border btn-p-lg"
                onClick={() => setProductDrawer(true)}
              >
                <Add variant="outline" className="icnax" size={20} />
              </button>
            </Popover>
          )}
          <button
            className={`act-btn all-border btn-p-lg ${coverSelected ? "actb" : ""}`}
            onClick={() => goTo("covers")}
          >
            {/* <Add variant="outline" className="icnax" size={20} /> */}
            Covers
          </button>

          <button
            className={`act-btn all-border btn-p-lg ${riskSelected ? "actb" : ""}`}
            onClick={() => goTo("risk")}
          >
            {/* <Add variant="outline" className="icnax" size={20} /> */}
            Risk
          </button>

          <button
            className={`act-btn all-border btn-p-lg ${usageSelected ? "actb" : ""}`}
            onClick={() => goTo("use")}
          >
            {/* <Add variant="outline" className="icnax" size={20} /> */}
            Usage
          </button>
        </div>
      </div>
      <div className="in-content xmargin">
        <div className="assign-table-div col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

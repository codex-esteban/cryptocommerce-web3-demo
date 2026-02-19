import React, { useEffect, useState } from "react";
import { apiGET } from "../../utilities/apiHelpers";
import { useSelector } from "react-redux";
import Card from "../../components/productComponents/Card";
import Web3ShopSection from "../Web3/Web3ShopSection";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [flavours, setFlavours] = useState([]);
  const [selectedFlavours, setSelectedFlavours] = useState([]);
  const [pots, setPots] = useState([]);
  const [selectedPots, setSelectedPots] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("");
  const [openSections, setOpenSections] = useState({
    brand: false, price: false, flavour: false, pots: false, productType: false,
  });
  const { currency, currencyConvertedRate } = useSelector((state) => state.user);

  const getProducts = async (page = 1) => {
    try {
      let url = `/v1/products/get-all-products?page=${page}&limit=12`;
      if (selectedBrands.length) url += `&brand=${selectedBrands.join(",")}`;
      if (selectedFlavours.length) url += `&flavour=${selectedFlavours.join(",")}`;
      if (selectedPots.length) url += `&pots=${selectedPots.join(",")}`;
      if (selectedProductTypes.length) url += `&productType=${selectedProductTypes.join(",")}`;
      if (minPrice) url += `&minPrice=${minPrice}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;
      if (sortBy) url += `&sortBy=${sortBy}`;
      const response = await apiGET(url);
      if (response?.status === 200) {
        setProducts(response.data?.data?.products || []);
        setTotalPages(response.data?.data?.totalPages || 1);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const getFilters = async () => {
    try {
      const response = await apiGET("/v1/products/get-filters");
      if (response?.status === 200) {
        setBrands(response.data?.data?.brands || []);
        setFlavours(response.data?.data?.flavours || []);
        setPots(response.data?.data?.pots || []);
        setProductTypes(response.data?.data?.productTypes || []);
      }
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  };

  useEffect(() => { getFilters(); }, []);

  useEffect(() => { getProducts(1); }, [selectedBrands, selectedFlavours, selectedPots, selectedProductTypes, minPrice, maxPrice, sortBy]);

  const toggleSection = (section) => setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));

  const toggleFilter = (value, selected, setSelected) => {
    setSelected((prev) => prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]);
  };

  const clearFilters = () => {
    setSelectedBrands([]); setSelectedFlavours([]); setSelectedPots([]);
    setSelectedProductTypes([]); setMinPrice(""); setMaxPrice(""); setSortBy("");
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ textAlign: "center", padding: "32px 0 16px", borderBottom: "1px solid #eee" }}>
        <h1 style={{ fontFamily: "Anton, sans-serif", fontSize: "32px", letterSpacing: "4px" }}>SHOP ALL</h1>
      </div>

      <div style={{ display: "flex", gap: "0", minHeight: "60vh" }}>
        {/* Sidebar */}
        <div style={{ width: "260px", minWidth: "220px", borderRight: "1px solid #eee", padding: "24px 20px" }}>
          <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid #eee" }}>Filter By</div>

          {[
            { key: "brand", label: "Brand", items: brands, selected: selectedBrands, setSelected: setSelectedBrands },
            { key: "flavour", label: "Flavour", items: flavours, selected: selectedFlavours, setSelected: setSelectedFlavours },
            { key: "pots", label: "Pots", items: pots, selected: selectedPots, setSelected: setSelectedPots },
            { key: "productType", label: "Product Type", items: productTypes, selected: selectedProductTypes, setSelected: setSelectedProductTypes },
          ].map(({ key, label, items, selected, setSelected }) => (
            <div key={key} style={{ borderBottom: "1px solid #eee", paddingBottom: "12px", marginBottom: "12px" }}>
              <div onClick={() => toggleSection(key)} style={{ display: "flex", justifyContent: "space-between", cursor: "pointer", fontWeight: 600, fontSize: "14px", padding: "8px 0" }}>
                <span>{label}</span>
                <span>{openSections[key] ? "-" : "+"}</span>
              </div>
              {!openSections[key] && <div style={{ fontSize: "13px", color: "#666" }}>ALL</div>}
              {openSections[key] && items.map((item) => (
                <label key={item} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", cursor: "pointer", padding: "4px 0" }}>
                  <input type="checkbox" checked={selected.includes(item)} onChange={() => toggleFilter(item, selected, setSelected)} />
                  {item}
                </label>
              ))}
            </div>
          ))}

          {/* Price */}
          <div style={{ borderBottom: "1px solid #eee", paddingBottom: "12px", marginBottom: "12px" }}>
            <div onClick={() => toggleSection("price")} style={{ display: "flex", justifyContent: "space-between", cursor: "pointer", fontWeight: 600, fontSize: "14px", padding: "8px 0" }}>
              <span>Price</span><span>{openSections.price ? "-" : "+"}</span>
            </div>
            {openSections.price && (
              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ width: "80px", padding: "6px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }} />
                <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ width: "80px", padding: "6px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }} />
              </div>
            )}
          </div>

          <div onClick={clearFilters} style={{ color: "#333", fontSize: "13px", cursor: "pointer", textDecoration: "underline" }}>Clear Filter x</div>
        </div>

        {/* Product Grid */}
        <div style={{ flex: 1, padding: "24px 32px" }}>
          {/* Sort bar */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "20px" }}>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: "8px 16px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", cursor: "pointer" }}>
              <option value="">⇅ SORT BY</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {/* Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "20px" }}>
            {products.length > 0 ? (
              products.map((product) => <Card key={product._id} item={product} />)
            ) : (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px", color: "#999", fontSize: "16px" }}>
                No products found.
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "32px" }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => getProducts(page)} style={{ padding: "8px 14px", border: "1px solid #ddd", borderRadius: "6px", background: currentPage === page ? "#0a0a0a" : "#fff", color: currentPage === page ? "#fff" : "#333", cursor: "pointer", fontWeight: currentPage === page ? 700 : 400 }}>
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Web3 CC Token Marketplace ── */}
      <Web3ShopSection />
    </div>
  );
};

export default ProductsPage;

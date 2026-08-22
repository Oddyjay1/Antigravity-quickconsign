"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/types/database";

export function CategoryFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "";

  const handleCategoryClick = (category: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category === activeCategory) {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="filter-group">
      <h3>Categories</h3>
      <div className="filter-pills">
        <button
          onClick={() => handleCategoryClick("")}
          className={`filter-pill ${!activeCategory ? "active" : ""}`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`filter-pill ${activeCategory === cat ? "active" : ""}`}
          >
            {CATEGORY_LABELS[cat as Category]}
          </button>
        ))}
      </div>
    </div>
  );
}

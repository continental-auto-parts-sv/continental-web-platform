"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import lightCategoryCatalogJson from "../data/light-product-categories.json";
import {
  parseProductCategoryCatalog,
  type ProductCategory,
} from "../lib/product-category-catalog";
import {
  addQuoteItem,
  getQuoteCategoryLabel,
  type QuoteItem,
  useQuoteItems,
  writeQuoteItems,
} from "../lib/quote-cart";
import { DevSettings, useDevSettingsState } from "./dev-settings";
import { PartIcon } from "./part-icon";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SpecialOrderRequestModal } from "./special-order-request-modal";
import { SpecialOrdersCallout } from "./special-orders-callout";
import { StoreCta } from "./store-cta";

import "./home-design.css";
import "./products-experience.css";

gsap.registerPlugin(useGSAP);

const usesStaticImageLoader = Boolean(process.env.NEXT_PUBLIC_BASE_PATH);

type ProductLineId = "livianos" | "comercial";

type ProductBrand = {
  name: string;
  src: string;
  shape?: "square" | "wide";
};

type ProductLine = {
  id: ProductLineId;
  title: string;
  description: string;
  categories: ProductCategory[];
  brands: ProductBrand[];
};

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

type CategoryEntry = {
  category: ProductCategory;
  path: ProductCategory[];
};

type CategoryGridStyle = CSSProperties & {
  "--category-column-desktop": number;
  "--category-column-mobile": number;
  "--category-column-tablet": number;
  "--category-row-desktop": number;
  "--category-row-mobile": number;
  "--category-row-tablet": number;
};

function getCategoryGridPosition(index: number, columnsPerPage: number) {
  const cardsPerPage = columnsPerPage * 2;

  if (index < cardsPerPage) {
    return {
      column: (index % columnsPerPage) + 1,
      row: Math.floor(index / columnsPerPage) + 1,
    };
  }

  const overflowIndex = index - cardsPerPage;

  return {
    column: columnsPerPage + Math.floor(overflowIndex / 2) + 1,
    row: (overflowIndex % 2) + 1,
  };
}

function getCategoryGridStyle(index: number): CategoryGridStyle {
  const desktop = getCategoryGridPosition(index, 5);
  const tablet = getCategoryGridPosition(index, 3);
  const mobile = getCategoryGridPosition(index, 2);

  return {
    "--category-column-desktop": desktop.column,
    "--category-column-mobile": mobile.column,
    "--category-column-tablet": tablet.column,
    "--category-row-desktop": desktop.row,
    "--category-row-mobile": mobile.row,
    "--category-row-tablet": tablet.row,
  };
}

function flattenCategoryEntries(
  categories: ProductCategory[],
  parentPath: ProductCategory[] = [],
): CategoryEntry[] {
  return categories.flatMap((category) => {
    const path = [...parentPath, category];

    return [
      { category, path },
      ...flattenCategoryEntries(category.children, path),
    ];
  });
}

function withOtherCategory(
  categories: ProductCategory[],
  otherArtwork?: string,
  getNestedOtherArtwork?: (category: ProductCategory) => string | undefined,
): ProductCategory[] {
  const categoriesWithNestedFallbacks = categories.map((category) => ({
    ...category,
    children:
      category.children.length > 0
        ? withOtherCategory(
            category.children,
            getNestedOtherArtwork?.(category),
            getNestedOtherArtwork,
          )
        : category.children,
  }));

  return [
    ...categoriesWithNestedFallbacks,
    {
      id: "otro",
      name: "Otro",
      description: "",
      artwork: otherArtwork,
      href: "/cotizar-repuestos",
      quoteEnabled: true,
      children: [],
    },
  ];
}

function getQuoteItemKey(lineId: ProductLine["id"], path: ProductCategory[]) {
  const category = path.at(-1);

  if (!category) {
    return lineId;
  }

  if (category.id !== "otro" || path.length === 1) {
    return `${lineId}:${category.id}`;
  }

  return `${lineId}:${path.map((pathCategory) => pathCategory.id).join(":")}`;
}

const lightCategoryCatalog = parseProductCategoryCatalog(
  lightCategoryCatalogJson,
);

const commercialCategoryCatalog = parseProductCategoryCatalog({
  schemaVersion: 1,
  lineId: "comercial",
  categories: [
    {
      id: "motor",
      name: "Motor",
      description: "",
      artwork: "comercial/general/motor",
    },
    {
      id: "transmision-y-caja",
      name: "Transmisión y caja",
      description: "",
      artwork: "comercial/general/transmision-y-caja",
    },
    {
      id: "sistema-de-frenos",
      name: "Sistema de frenos",
      description: "",
      artwork: "comercial/general/sistema-de-frenos",
    },
    {
      id: "suspension-y-direccion",
      name: "Suspensión y dirección",
      description: "",
      artwork: "comercial/general/suspension-y-direccion",
    },
    {
      id: "tren-de-rodaje-y-ejes",
      name: "Tren de rodaje y ejes",
      description: "",
      artwork: "comercial/general/tren-de-rodaje-y-ejes",
    },
    {
      id: "sistema-hidraulico",
      name: "Sistema hidráulico",
      description: "",
      artwork: "comercial/general/sistema-hidraulico",
    },
    {
      id: "sistema-electrico-y-electronico",
      name: "Sistema eléctrico y electrónico",
      description: "",
      artwork: "comercial/general/sistema-electrico-y-electronico",
    },
    {
      id: "lubricantes-y-fluidos",
      name: "Lubricantes y fluidos",
      description: "",
      artwork: "comercial/general/lubricantes-y-fluidos",
    },
  ],
});

const existingProductBrands: Record<ProductLineId, ProductBrand[]> = {
  livianos: [
    {
      name: "Bosch",
      src: "/images/product-brands/light/bosch.png",
    },
    {
      name: "TRW",
      src: "/images/product-brands/light/trw.png",
    },
    {
      name: "Febi Bilstein",
      src: "/images/product-brands/light/febi-bilstein.png",
      shape: "square",
    },
    {
      name: "ZF",
      src: "/images/product-brands/light/zf.png",
      shape: "square",
    },
    {
      name: "JP Group",
      src: "/images/product-brands/light/jp-group.webp",
    },
    {
      name: "EMPI",
      src: "/images/product-brands/light/empi.png",
      shape: "square",
    },
  ],
  comercial: [
    {
      name: "WABCO",
      src: "/images/product-brands/heavy/wabco.png",
    },
    {
      name: "Mercedes-Benz",
      src: "/images/product-brands/heavy/mercedes-benz.png",
      shape: "square",
    },
    {
      name: "TRW",
      src: "/images/product-brands/heavy/trw.png",
    },
    {
      name: "Bosch",
      src: "/images/product-brands/heavy/bosch.png",
    },
    {
      name: "Febi Bilstein",
      src: "/images/product-brands/heavy/febi-bilstein.png",
      shape: "square",
    },
    {
      name: "Kolbenschmidt",
      src: "/images/product-brands/heavy/kolbenschmidt.webp",
    },
    {
      name: "Valeo",
      src: "/images/product-brands/heavy/valeo.webp",
    },
    {
      name: "Blue Print",
      src: "/images/product-brands/heavy/blue-print.png",
      shape: "square",
    },
  ],
};

const selectedProductBrands: Array<ProductBrand & { lines: ProductLineId[] }> =
  [
    {
      lines: ["livianos"],
      name: "BBR Automotive",
      src: "/images/product-brands/shared/bbr-automotive.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Bendix",
      src: "/images/product-brands/shared/bendix.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "BERU",
      shape: "square",
      src: "/images/product-brands/shared/beru.webp",
    },
    {
      lines: ["livianos"],
      name: "Bilstein",
      src: "/images/product-brands/shared/bilstein.webp",
    },
    {
      lines: ["livianos"],
      name: "Borsehung",
      shape: "square",
      src: "/images/product-brands/shared/borsehung.webp",
    },
    {
      lines: ["livianos"],
      name: "Continental",
      src: "/images/product-brands/shared/continental.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "CoolXpert",
      src: "/images/product-brands/shared/coolxpert.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "DAI",
      src: "/images/product-brands/shared/dai.webp",
    },
    {
      lines: ["livianos"],
      name: "Delco Remy",
      shape: "square",
      src: "/images/product-brands/shared/delco-remy.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Elring",
      shape: "square",
      src: "/images/product-brands/shared/elring.webp",
    },
    {
      lines: ["livianos"],
      name: "Ferodo",
      src: "/images/product-brands/shared/ferodo.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Hengst Filtration",
      src: "/images/product-brands/shared/hengst-filtration.webp",
    },
    {
      lines: ["comercial"],
      name: "Knorr-Bremse",
      src: "/images/product-brands/shared/knorr-bremse.webp",
    },
    {
      lines: ["livianos"],
      name: "Lemförder",
      src: "/images/product-brands/shared/lemforder.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Magneti Marelli",
      src: "/images/product-brands/shared/magneti-marelli.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "MAHLE",
      src: "/images/product-brands/shared/mahle.webp",
    },
    {
      lines: ["livianos"],
      name: "MEYLE",
      src: "/images/product-brands/shared/meyle.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Motorservice",
      src: "/images/product-brands/shared/motorservice.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "NGK",
      shape: "square",
      src: "/images/product-brands/shared/ngk.webp",
    },
    {
      lines: ["livianos"],
      name: "Pierburg",
      src: "/images/product-brands/shared/pierburg.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "Rheinmetall",
      src: "/images/product-brands/shared/rheinmetall.webp",
    },
    {
      lines: ["livianos", "comercial"],
      name: "SACHS",
      src: "/images/product-brands/shared/sachs.webp",
    },
    {
      lines: ["livianos"],
      name: "Textar",
      src: "/images/product-brands/shared/textar.webp",
    },
    {
      lines: ["livianos"],
      name: "Valeo",
      src: "/images/product-brands/heavy/valeo.webp",
    },
    {
      lines: ["comercial"],
      name: "ZF",
      shape: "square",
      src: "/images/product-brands/light/zf.png",
    },
  ];

function getProductBrands(lineId: ProductLineId) {
  const brands = [
    ...existingProductBrands[lineId],
    ...selectedProductBrands
      .filter((brand) => brand.lines.includes(lineId))
      .map(({ name, shape, src }) => ({ name, shape, src })),
  ];
  const uniqueBrands = new Map<string, ProductBrand>();

  for (const brand of brands) {
    const key = normalizeSearchValue(brand.name);

    if (!uniqueBrands.has(key)) {
      uniqueBrands.set(key, brand);
    }
  }

  return [...uniqueBrands.values()].sort((left, right) =>
    left.name.localeCompare(right.name, "es", { sensitivity: "base" }),
  );
}

const productLines: ProductLine[] = [
  {
    id: "livianos",
    title: "Línea de Livianos",
    description: "Repuestos para automóviles, SUV y vehículos de uso diario.",
    categories: withOtherCategory(
      lightCategoryCatalog.categories,
      "livianos/general/otro",
      (category) => `livianos/${category.id}/${category.id}-otro`,
    ),
    brands: getProductBrands("livianos"),
  },
  {
    id: "comercial",
    title: "Línea Comercial",
    description: "Repuestos para camiones, buses y transporte pesado.",
    categories: withOtherCategory(
      commercialCategoryCatalog.categories,
      "comercial/general/otro",
    ),
    brands: getProductBrands("comercial"),
  },
];

function CategoryArtwork({ category }: { category: ProductCategory }) {
  if (!category.artwork) {
    if (!category.icon) {
      return (
        <span
          className="products-category-art products-category-art-empty"
          aria-hidden="true"
        />
      );
    }

    return (
      <span className="products-category-icon">
        <PartIcon kind={category.icon} />
      </span>
    );
  }

  const shouldBypassOptimizer = category.artwork === "filter-v2";

  return (
    <span className="products-category-art" aria-hidden="true">
      <Image
        className="products-category-image products-category-image-dark"
        src={`/images/categories/${category.artwork}-dark.webp`}
        alt=""
        width={1024}
        height={1024}
        sizes="(max-width: 760px) 45vw, 190px"
        loading={shouldBypassOptimizer ? "eager" : "lazy"}
        unoptimized={shouldBypassOptimizer && !usesStaticImageLoader}
      />
      <Image
        className="products-category-image products-category-image-light"
        src={`/images/categories/${category.artwork}-light.webp`}
        alt=""
        width={1024}
        height={1024}
        sizes="(max-width: 760px) 45vw, 190px"
        loading={shouldBypassOptimizer ? "eager" : "lazy"}
        unoptimized={shouldBypassOptimizer && !usesStaticImageLoader}
      />
    </span>
  );
}

function QuoteItemSelectionModal({
  item,
  onClose,
  onConfirm,
}: {
  item: QuoteItem;
  onClose: () => void;
  onConfirm: (note: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogCardRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState(item.note ?? "");
  const categoryLabel = getQuoteCategoryLabel(item);

  useGSAP(
    () => {
      const dialog = dialogRef.current;
      const dialogCard = dialogCardRef.current;

      if (!dialog || !dialogCard) {
        return;
      }

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }

      noteRef.current?.focus({ preventScroll: true });

      const prefersReducedMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!prefersReducedMotion) {
        gsap.fromTo(
          dialog,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: "power2.out" },
        );
        gsap.fromTo(
          dialogCard,
          { scale: 0.96, y: 18 },
          {
            duration: 0.42,
            ease: "back.out(1.45)",
            scale: 1,
            y: 0,
          },
        );
      }

      return () => {
        if (dialog.open && typeof dialog.close === "function") {
          dialog.close();
        }
      };
    },
    { scope: dialogRef },
  );

  function closeDialog() {
    const dialog = dialogRef.current;

    if (dialog && typeof dialog.close === "function") {
      dialog.close();
    }

    onClose();
  }

  function confirmSelection() {
    const dialog = dialogRef.current;

    if (dialog && typeof dialog.close === "function") {
      dialog.close();
    }

    onConfirm(note.trim());
  }

  return (
    <dialog
      className="products-quote-dialog"
      ref={dialogRef}
      aria-labelledby="products-quote-dialog-title"
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDialog();
        }
      }}
    >
      <div className="products-quote-dialog-card" ref={dialogCardRef}>
        <button
          className="products-quote-dialog-close"
          type="button"
          aria-label="Cerrar detalle del repuesto"
          onClick={closeDialog}
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="products-quote-dialog-artwork" aria-hidden="true">
          {item.artwork ? (
            <>
              <Image
                className="products-quote-dialog-image products-category-image-dark"
                src={`/images/categories/${item.artwork}-dark.webp`}
                alt=""
                width={1024}
                height={1024}
                sizes="(max-width: 680px) 72vw, 360px"
              />
              <Image
                className="products-quote-dialog-image products-category-image-light"
                src={`/images/categories/${item.artwork}-light.webp`}
                alt=""
                width={1024}
                height={1024}
                sizes="(max-width: 680px) 72vw, 360px"
              />
            </>
          ) : (
            <span className="products-quote-dialog-artwork-fallback">+</span>
          )}
        </div>

        <form
          className="products-quote-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            confirmSelection();
          }}
        >
          <p className="products-quote-dialog-category">
            {categoryLabel ? `Categoría: ${categoryLabel}` : item.lineName}
          </p>
          <h2 id="products-quote-dialog-title">{item.name}</h2>
          <p className="products-quote-dialog-prompt">
            Cuéntanos un poco más sobre el repuesto que buscas para ayudarte a
            identificar la pieza correcta.
          </p>

          <label className="products-quote-dialog-field">
            <span>Detalles o notas de tu repuesto</span>
            <textarea
              ref={noteRef}
              maxLength={500}
              rows={4}
              value={note}
              placeholder="Escribe aquí el nombre exacto de la pieza, lado (izq/der), motor o código OEM..."
              onChange={(event) => setNote(event.target.value)}
            />
          </label>

          <div className="products-quote-dialog-actions">
            <button
              className="products-quote-dialog-cancel"
              type="button"
              onClick={closeDialog}
            >
              Cancelar
            </button>
            <button
              className="button products-quote-dialog-submit"
              type="submit"
            >
              Agregar a cotización <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

export function ProductCategoryCard({
  category,
  gridStyle,
  hideQuoteAction = false,
  isQuoted = false,
  onSelect,
  onQuote,
}: {
  category: ProductCategory;
  gridStyle?: CSSProperties;
  hideQuoteAction?: boolean;
  isQuoted?: boolean;
  onSelect?: (category: ProductCategory) => void;
  onQuote?: (
    category: ProductCategory,
    sourceElement: HTMLButtonElement,
  ) => void;
}) {
  const isLeafCategory = category.children.length === 0;
  const usesCategoryAppearance =
    isLeafCategory && hideQuoteAction && Boolean(onQuote);
  const cardClassName = `products-category-card${
    category.artwork || category.icon ? "" : " products-category-card-empty-art"
  }${isLeafCategory && !usesCategoryAppearance ? " products-category-card-leaf" : ""}${
    category.id === "limpiaparabrisas-y-lavaparabrisas"
      ? " products-category-card-long-title"
      : ""
  }`;

  if (isLeafCategory && !category.quoteEnabled) {
    return (
      <article
        className={`${cardClassName} products-category-card-static`}
        style={gridStyle}
      >
        <CategoryArtwork category={category} />
        <div>
          <h3>{category.name}</h3>
          <p>{category.description}</p>
        </div>
      </article>
    );
  }

  if (usesCategoryAppearance && onQuote) {
    return (
      <button
        className={`${cardClassName} products-category-card-button products-category-card-quote-button`}
        type="button"
        style={gridStyle}
        aria-label={`${category.name}${
          isQuoted ? ". Agregado a cotización" : ""
        }`}
        aria-pressed={isQuoted}
        data-quoted={isQuoted}
        onClick={(event) => onQuote(category, event.currentTarget)}
      >
        <CategoryArtwork category={category} />
        <span className="products-category-copy">
          <span
            className="products-category-title"
            role="heading"
            aria-level={3}
          >
            {category.name}
          </span>
          {category.description && (
            <span className="products-category-description">
              {category.description}
            </span>
          )}
        </span>
      </button>
    );
  }

  if (isLeafCategory) {
    const content = (
      <>
        <CategoryArtwork category={category} />
        <span className="products-category-copy products-category-copy-leaf">
          <span
            className="products-category-title"
            role="heading"
            aria-level={3}
          >
            {category.name}
          </span>
          {category.description && (
            <span className="products-category-description">
              {category.description}
            </span>
          )}
          <span className="products-category-action">
            {isQuoted ? "Agregado a cotización" : "Cotizar repuesto"}
            <span aria-hidden="true">{isQuoted ? "✓" : "+"}</span>
          </span>
        </span>
      </>
    );

    if (onQuote) {
      return (
        <button
          className={`${cardClassName} products-category-card-quote-button`}
          type="button"
          style={gridStyle}
          aria-label={`${category.name}. ${
            isQuoted ? "Agregado a cotización" : "Cotizar repuesto"
          }`}
          aria-pressed={isQuoted}
          data-quoted={isQuoted}
          onClick={(event) => onQuote(category, event.currentTarget)}
        >
          {content}
        </button>
      );
    }

    return (
      <Link className={cardClassName} href={category.href} style={gridStyle}>
        {content}
      </Link>
    );
  }

  return (
    <button
      className={`${cardClassName} products-category-card-button`}
      type="button"
      style={gridStyle}
      onClick={() => onSelect?.(category)}
    >
      <CategoryArtwork category={category} />
      <span className="products-category-copy">
        <span className="products-category-title" role="heading" aria-level={3}>
          {category.name}
        </span>
        {category.description && (
          <span className="products-category-description">
            {category.description}
          </span>
        )}
      </span>
    </button>
  );
}

function ProductLineSection({
  line,
  onQuote,
  quoteItems,
}: {
  line: ProductLine;
  onQuote: (item: QuoteItem, sourceElement?: HTMLButtonElement) => void;
  quoteItems: QuoteItem[];
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [areBrandsExpanded, setAreBrandsExpanded] = useState(false);
  const [categoryPath, setCategoryPath] = useState<ProductCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);
  const brandTrackRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionListRef = useRef<HTMLUListElement>(null);
  const currentCategory = categoryPath.at(-1);
  const displayedCategories = currentCategory?.children ?? line.categories;
  const normalizedQuery = normalizeSearchValue(searchQuery.trim());
  const currentEntries = displayedCategories.map((category) => ({
    category,
    path: [...categoryPath, category],
  }));
  const searchableEntries = currentCategory
    ? flattenCategoryEntries(currentCategory.children, categoryPath)
    : flattenCategoryEntries(line.categories);
  const visibleEntries = normalizedQuery
    ? searchableEntries.filter(({ category }) =>
        normalizeSearchValue(category.name).includes(normalizedQuery),
      )
    : currentEntries;
  const suggestedEntries = normalizedQuery ? visibleEntries.slice(0, 6) : [];
  const usesCompactGrid = visibleEntries.length <= 12;
  const categoryLabel = currentCategory
    ? `Subcategorías de ${currentCategory.name}`
    : `Categorías de ${line.title}`;
  const quoteCategory = (
    category: ProductCategory,
    path: ProductCategory[],
    sourceElement?: HTMLButtonElement,
  ) => {
    const parentCategoryPath = path
      .slice(0, -1)
      .map((pathCategory) => pathCategory.name);

    onQuote(
      {
        artwork: category.artwork,
        categoryPath:
          parentCategoryPath.length > 0 ? parentCategoryPath : [category.name],
        key: getQuoteItemKey(line.id, path),
        id: category.id,
        name: category.name,
        lineId: line.id,
        lineName: line.title,
      },
      sourceElement,
    );
  };

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel || isExpanded) {
      return;
    }

    carousel.scrollTo?.({ left: 0, behavior: "auto" });

    const updateControls = () => {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;

      setCanScrollBack(carousel.scrollLeft > 2);
      setCanScrollForward(carousel.scrollLeft < maxScroll - 2);
    };

    updateControls();
    carousel.addEventListener("scroll", updateControls, { passive: true });

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateControls);

    resizeObserver?.observe(carousel);

    return () => {
      carousel.removeEventListener("scroll", updateControls);
      resizeObserver?.disconnect();
    };
  }, [currentCategory?.id, isExpanded, searchQuery]);

  useGSAP(
    () => {
      const brandTrack = brandTrackRef.current;
      const prefersReducedMotion =
        Boolean(
          brandTrack?.closest<HTMLElement>("[data-reduced-motion='true']"),
        ) || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (!brandTrack || areBrandsExpanded || prefersReducedMotion) {
        return;
      }

      gsap.fromTo(
        brandTrack,
        { xPercent: 0 },
        {
          duration: Math.max(28, line.brands.length * 2.2),
          ease: "none",
          repeat: -1,
          xPercent: -50,
        },
      );
    },
    {
      dependencies: [areBrandsExpanded, line.brands.length],
      revertOnUpdate: true,
    },
  );

  const scrollCarousel = (direction: -1 | 1) => {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    carousel.scrollBy({
      left: direction * carousel.clientWidth * 0.82,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const toggleExpanded = () => {
    carouselRef.current?.scrollTo?.({ left: 0, behavior: "auto" });
    setIsExpanded((current) => !current);
  };

  const navigateToCategory = (path: ProductCategory[]) => {
    setCategoryPath(path);
    setSearchQuery("");
    carouselRef.current?.scrollTo?.({ left: 0, behavior: "auto" });
  };

  const navigateToLevel = (level: number) => {
    setCategoryPath((currentPath) => currentPath.slice(0, level));
    setSearchQuery("");
    carouselRef.current?.scrollTo?.({ left: 0, behavior: "auto" });
  };

  const getSuggestionButtons = () =>
    Array.from(
      suggestionListRef.current?.querySelectorAll<HTMLButtonElement>(
        "button[data-suggestion-option]",
      ) ?? [],
    );

  const focusSuggestion = (index: number) => {
    const suggestionButtons = getSuggestionButtons();

    if (suggestionButtons.length === 0) {
      return;
    }

    const wrappedIndex =
      (index + suggestionButtons.length) % suggestionButtons.length;

    suggestionButtons[wrappedIndex]?.focus();
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const suggestionButtons = getSuggestionButtons();

    if (suggestionButtons.length === 0) {
      return;
    }

    event.preventDefault();
    focusSuggestion(
      event.key === "ArrowDown" ? 0 : suggestionButtons.length - 1,
    );
  };

  const handleSuggestionKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      searchInputRef.current?.focus();
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const suggestionButtons = getSuggestionButtons();
    const currentIndex = suggestionButtons.indexOf(
      event.target as HTMLButtonElement,
    );

    if (currentIndex === -1) {
      return;
    }

    event.preventDefault();
    focusSuggestion(currentIndex + (event.key === "ArrowDown" ? 1 : -1));
  };

  return (
    <section
      className={`products-line products-line-${line.id}`}
      id={line.id}
      aria-labelledby={`${line.id}-title`}
    >
      <div className="container products-line-card">
        <header className="products-line-heading">
          <span className="products-line-icon" aria-hidden>
            {line.id === "livianos" ? (
              <>
                <Image
                  className="products-line-logo products-line-logo-light"
                  src="/images/brands/cap-linea-liviana.png"
                  alt=""
                  width={515}
                  height={515}
                  sizes="(max-width: 760px) 52px, 72px"
                  unoptimized={!usesStaticImageLoader}
                />
                <Image
                  className="products-line-logo products-line-logo-dark"
                  src="/images/brands/cap-linea-liviana-dark.png"
                  alt=""
                  width={515}
                  height={515}
                  sizes="(max-width: 760px) 52px, 72px"
                  unoptimized={!usesStaticImageLoader}
                />
              </>
            ) : (
              <>
                <Image
                  className="products-line-logo products-line-logo-commercial products-line-logo-light"
                  src="/images/brands/cap-linea-comercial.png"
                  alt=""
                  width={1537}
                  height={516}
                  sizes="(max-width: 760px) 104px, 142px"
                  unoptimized={!usesStaticImageLoader}
                />
                <Image
                  className="products-line-logo products-line-logo-commercial products-line-logo-dark"
                  src="/images/brands/cap-linea-comercial-dark.png"
                  alt=""
                  width={1537}
                  height={516}
                  sizes="(max-width: 760px) 104px, 142px"
                  unoptimized={!usesStaticImageLoader}
                />
              </>
            )}
          </span>
          <div>
            <h2 id={`${line.id}-title`}>{line.title}</h2>
            <p>{line.description}</p>
          </div>
          <div className="products-line-actions">
            {!usesCompactGrid && !isExpanded && (
              <div
                className="products-carousel-controls"
                aria-label={`Navegar categorías de ${line.title}`}
              >
                <button
                  type="button"
                  aria-label="Ver categorías anteriores"
                  disabled={!canScrollBack}
                  onClick={() => scrollCarousel(-1)}
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  aria-label="Ver categorías siguientes"
                  disabled={!canScrollForward}
                  onClick={() => scrollCarousel(1)}
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
            {!usesCompactGrid && (
              <button
                className="products-line-link"
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`${line.id}-categories`}
                onClick={toggleExpanded}
              >
                {isExpanded ? "Ver menos" : "Ver todos"}
                <span aria-hidden="true">{isExpanded ? "↑" : "↓"}</span>
              </button>
            )}
          </div>
        </header>

        {line.id === "livianos" && (
          <div className="products-category-tools">
            <div className="products-category-search">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              {currentCategory && (
                <span className="products-category-filter-tag">
                  <span>{currentCategory.name}</span>
                  <button
                    type="button"
                    aria-label={`Quitar filtro ${currentCategory.name}`}
                    onClick={() => navigateToLevel(0)}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </span>
              )}
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                autoComplete="off"
                aria-label="Buscar categorías"
                aria-autocomplete="list"
                aria-controls="livianos-category-suggestions"
                placeholder={
                  currentCategory
                    ? `Buscar dentro de ${currentCategory.name}`
                    : "Buscar en todo el catálogo"
                }
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                }}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
            {suggestedEntries.length > 0 && (
              <ul
                className="products-category-suggestions"
                id="livianos-category-suggestions"
                aria-label="Sugerencias de categorías"
                ref={suggestionListRef}
                onKeyDown={handleSuggestionKeyDown}
              >
                {suggestedEntries.map(({ category, path }) => {
                  const parentLabel = path
                    .slice(0, -1)
                    .map((pathCategory) => pathCategory.name)
                    .join(" / ");
                  const content = (
                    <>
                      <span>{category.name}</span>
                      <small>{parentLabel || "Categoría principal"}</small>
                    </>
                  );
                  const key = path
                    .map((pathCategory) => pathCategory.id)
                    .join("/");
                  const suggestionLabel = parentLabel
                    ? `${category.name}, en ${parentLabel}`
                    : category.name;

                  return (
                    <li key={key}>
                      {category.children.length > 0 ? (
                        <button
                          type="button"
                          data-suggestion-option
                          aria-label={suggestionLabel}
                          onClick={() => navigateToCategory(path)}
                        >
                          {content}
                        </button>
                      ) : category.quoteEnabled ? (
                        <button
                          type="button"
                          data-suggestion-option
                          aria-label={`${suggestionLabel}. Agregar a cotización`}
                          onClick={() => quoteCategory(category, path)}
                        >
                          {content}
                        </button>
                      ) : (
                        <span>{content}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <div
          className={`products-category-grid${
            isExpanded ? " is-expanded" : ""
          }${usesCompactGrid ? " is-compact" : ""}`}
          id={`${line.id}-categories`}
          ref={carouselRef}
          role="region"
          aria-label={categoryLabel}
          aria-roledescription={isExpanded ? undefined : "carrusel"}
        >
          {visibleEntries.map(({ category, path }, index) => (
            <ProductCategoryCard
              category={category}
              gridStyle={getCategoryGridStyle(index)}
              hideQuoteAction={
                line.id === "livianos" &&
                categoryPath.length === 0 &&
                (category.id === "otro" || category.id === "herramientas")
              }
              isQuoted={quoteItems.some(
                (item) => item.key === getQuoteItemKey(line.id, path),
              )}
              key={path.map((pathCategory) => pathCategory.id).join("/")}
              onSelect={() => navigateToCategory(path)}
              onQuote={
                category.children.length === 0 && category.quoteEnabled
                  ? (selectedCategory, sourceElement) =>
                      quoteCategory(selectedCategory, path, sourceElement)
                  : undefined
              }
            />
          ))}
          {visibleEntries.length === 0 && (
            <div className="products-category-empty" role="status">
              <strong>No encontramos coincidencias.</strong>
              <span>Prueba con otra palabra.</span>
            </div>
          )}
        </div>

        <div className="products-brand-rail">
          <div className="products-brand-heading">
            <p>Marcas que Comercializamos</p>
            <button
              className="products-brand-toggle"
              type="button"
              aria-controls={`${line.id}-brands`}
              aria-expanded={areBrandsExpanded}
              onClick={() => setAreBrandsExpanded((current) => !current)}
            >
              {areBrandsExpanded ? "Ver menos" : "Ver más"}
            </button>
          </div>
          <div
            className={`products-brand-display ${
              areBrandsExpanded ? "is-expanded" : "is-carousel"
            }`}
            id={`${line.id}-brands`}
          >
            {areBrandsExpanded ? (
              <ul
                className="products-brand-list"
                aria-label={`Marcas de ${line.title}`}
              >
                {line.brands.map((brand) => (
                  <li key={brand.name}>
                    <Image
                      className={`products-brand-logo products-brand-logo-${brand.shape ?? "wide"}`}
                      src={brand.src}
                      alt={brand.name}
                      width={360}
                      height={180}
                      sizes="(max-width: 520px) 35vw, (max-width: 900px) 22vw, 140px"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="products-brand-track" ref={brandTrackRef}>
                {[false, true].map((isDuplicate) => (
                  <ul
                    className="products-brand-list"
                    aria-hidden={isDuplicate || undefined}
                    aria-label={
                      isDuplicate ? undefined : `Marcas de ${line.title}`
                    }
                    key={isDuplicate ? "duplicate" : "primary"}
                  >
                    {line.brands.map((brand) => (
                      <li key={brand.name}>
                        <Image
                          className={`products-brand-logo products-brand-logo-${brand.shape ?? "wide"}`}
                          src={brand.src}
                          alt={isDuplicate ? "" : brand.name}
                          width={360}
                          height={180}
                          sizes="(max-width: 520px) 35vw, (max-width: 900px) 22vw, 140px"
                        />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductsExperience() {
  const quoteItems = useQuoteItems();
  const pageRef = useRef<HTMLDivElement>(null);
  const quoteLinkRef = useRef<HTMLAnchorElement>(null);
  const quoteFlightLayerRef = useRef<HTMLDivElement>(null);
  const animateQuoteToBagRef = useRef<
    (sourceElement: HTMLButtonElement) => void
  >(() => undefined);
  const pendingQuoteSourceRef = useRef<HTMLButtonElement | null>(null);
  const [pendingQuoteItem, setPendingQuoteItem] = useState<QuoteItem | null>(
    null,
  );
  const [commercialCategory, setCommercialCategory] =
    useState<QuoteItem | null>(null);
  const {
    accessibilityPreview,
    categoryTitleFont,
    heroLayout,
    increasedContrast,
    pageScale,
    reducedMotion,
    reducedTransparency,
    setAccessibilityPreview,
    setCategoryTitleFont,
    setHeroLayout,
    setPageScale,
  } = useDevSettingsState();

  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) {
        return;
      }

      animateQuoteToBagRef.current = contextSafe(
        (sourceElement: HTMLButtonElement) => {
          const quoteLink = quoteLinkRef.current;
          const flightLayer = quoteFlightLayerRef.current;
          const prefersReducedMotion =
            pageRef.current?.dataset.reducedMotion === "true" ||
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

          if (!quoteLink || !flightLayer || prefersReducedMotion) {
            return;
          }

          const sourceBounds = sourceElement.getBoundingClientRect();
          const targetBounds = quoteLink.getBoundingClientRect();

          if (
            sourceBounds.width === 0 ||
            sourceBounds.height === 0 ||
            targetBounds.width === 0 ||
            targetBounds.height === 0
          ) {
            return;
          }

          const flyerSize = Math.min(
            56,
            Math.max(42, sourceBounds.width * 0.24),
          );
          const startX =
            sourceBounds.left + sourceBounds.width / 2 - flyerSize / 2;
          const startY =
            sourceBounds.top + sourceBounds.height / 3 - flyerSize / 2;
          const targetX =
            targetBounds.left + targetBounds.width / 2 - flyerSize / 2;
          const targetY =
            targetBounds.top + targetBounds.height / 2 - flyerSize / 2;
          const flyer = document.createElement("span");
          const artwork = sourceElement.querySelector<HTMLElement>(
            ".products-category-art, .products-category-icon",
          );

          flyer.className = "products-quote-flyer";
          flyer.setAttribute("aria-hidden", "true");

          if (artwork) {
            flyer.append(artwork.cloneNode(true));
          } else {
            flyer.classList.add("products-quote-flyer-fallback");
            flyer.textContent = "+";
          }

          flightLayer.append(flyer);

          gsap.set(flyer, {
            autoAlpha: 0,
            height: flyerSize,
            left: startX,
            scale: 0.88,
            top: startY,
            width: flyerSize,
          });

          gsap
            .timeline({
              onComplete: () => flyer.remove(),
            })
            .to(flyer, {
              autoAlpha: 1,
              duration: 0.1,
              ease: "power1.out",
              scale: 1,
            })
            .to(
              flyer,
              {
                autoAlpha: 0.72,
                duration: 0.46,
                ease: "power2.in",
                scale: 0.28,
                x: targetX - startX,
                y: targetY - startY,
              },
              0.05,
            )
            .to(
              quoteLink,
              {
                duration: 0.12,
                ease: "power2.out",
                scale: 1.12,
              },
              0.42,
            )
            .to(quoteLink, {
              clearProps: "transform",
              duration: 0.2,
              ease: "back.out(2)",
              scale: 1,
            });
        },
      );

      return () => {
        animateQuoteToBagRef.current = () => undefined;
        quoteFlightLayerRef.current?.replaceChildren();
      };
    },
    { scope: pageRef },
  );

  const toggleQuoteItem = (
    item: QuoteItem,
    sourceElement?: HTMLButtonElement,
  ) => {
    const isAlreadyQuoted = quoteItems.some(
      (quoteItem) => quoteItem.key === item.key,
    );

    if (!isAlreadyQuoted) {
      pendingQuoteSourceRef.current = sourceElement ?? null;
      setPendingQuoteItem(item);

      return;
    }

    writeQuoteItems(
      quoteItems.filter((quoteItem) => quoteItem.key !== item.key),
    );
  };

  const confirmQuoteItem = (note: string) => {
    if (!pendingQuoteItem) {
      return;
    }

    const sourceElement = pendingQuoteSourceRef.current;
    const item = note ? { ...pendingQuoteItem, note } : pendingQuoteItem;

    setPendingQuoteItem(null);
    pendingQuoteSourceRef.current = null;

    if (sourceElement) {
      animateQuoteToBagRef.current(sourceElement);
    }

    writeQuoteItems(addQuoteItem(quoteItems, item));
  };

  return (
    <div
      className="home-page products-page"
      ref={pageRef}
      data-category-title-font={categoryTitleFont}
      data-page-scale={pageScale}
      data-reduced-motion={reducedMotion}
      data-reduced-transparency={reducedTransparency}
      data-increased-contrast={increasedContrast}
    >
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader quoteLinkRef={quoteLinkRef} />
      <div
        className="products-quote-flight-layer"
        ref={quoteFlightLayerRef}
        aria-hidden="true"
      />
      <main id="contenido">
        <section className="products-hero" aria-labelledby="products-title">
          <div className="container products-hero-card">
            <header className="products-hero-title">
              <div>
                <h1 className="page-display-title" id="products-title">
                  Productos
                </h1>
              </div>
            </header>
            <div className="products-hero-copy">
              <div className="products-hero-message">
                <h2>
                  El repuesto ideal,
                  <br />
                  <em>para cada camino.</em>
                </h2>
              </div>
              <div className="products-hero-support">
                <p>
                  Explora nuestras líneas de repuestos para vehículos livianos y
                  transporte pesado. Selecciona una categoría o habla con
                  nuestro equipo para identificar la pieza correcta.
                </p>
                <nav aria-label="Ir a una línea de productos">
                  <a
                    className="products-line-jump products-line-jump-livianos"
                    href="#livianos"
                  >
                    Ver Línea Livianos
                  </a>
                  <a
                    className="products-line-jump products-line-jump-comercial"
                    href="#comercial"
                  >
                    Ver Línea Comercial
                  </a>
                </nav>
              </div>
            </div>
          </div>
        </section>

        <div className="products-catalog">
          <ProductLineSection
            line={productLines[0]}
            quoteItems={quoteItems}
            onQuote={toggleQuoteItem}
          />
          <ProductLineSection
            line={productLines[1]}
            quoteItems={quoteItems}
            onQuote={setCommercialCategory}
          />
        </div>

        {commercialCategory && (
          <SpecialOrderRequestModal
            autoOpen
            initialPart={commercialCategory.name}
            mode="commercial"
            onClose={() => setCommercialCategory(null)}
          />
        )}

        {pendingQuoteItem && (
          <QuoteItemSelectionModal
            item={pendingQuoteItem}
            onClose={() => {
              pendingQuoteSourceRef.current = null;
              setPendingQuoteItem(null);
            }}
            onConfirm={confirmQuoteItem}
          />
        )}

        {/*<section*/}
        {/*  className="products-final-cta"*/}
        {/*  aria-labelledby="products-cta-title"*/}
        {/*>*/}
        {/*  <div className="container products-final-cta-inner">*/}
        {/*    <div>*/}
        {/*      <h2 id="products-cta-title">¿No encuentras tu repuesto?</h2>*/}
        {/*    </div>*/}
        {/*    <div>*/}
        {/*      <p>*/}
        {/*        Cuéntanos qué repuesto necesitas y los datos de tu vehículo. Con*/}
        {/*        la marca, el modelo, el año o el VIN, te ayudamos a encontrar la*/}
        {/*        opción adecuada.*/}
        {/*      </p>*/}
        {/*      <Link className="button" href="/cotizar-repuestos">*/}
        {/*        Hablemos de tu vehículo <span aria-hidden="true">↗</span>*/}
        {/*      </Link>*/}
        {/*    </div>*/}
        {/*  </div>*/}
        {/*</section>*/}

        <SpecialOrdersCallout />

        <StoreCta products />
      </main>
      <DevSettings
        heroLayout={heroLayout}
        pageScale={pageScale}
        accessibilityPreview={accessibilityPreview}
        categoryTitleFont={categoryTitleFont}
        onHeroLayoutChange={setHeroLayout}
        onPageScaleChange={setPageScale}
        onAccessibilityPreviewChange={setAccessibilityPreview}
        onCategoryTitleFontChange={setCategoryTitleFont}
        showHeroControls={false}
        showCategoryFontControls
      />
      <SiteFooter topHref="#contenido" />
    </div>
  );
}

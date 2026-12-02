import Image from "next/image";
import Link from "next/link";

import "./mercadito-coming-soon.css";

export function MercaditoComingSoon() {
  return (
    <section
      className="mercadito-coming-soon"
      aria-labelledby="mercadito-coming-soon-title"
    >
      <div className="mercadito-coming-soon-pattern" aria-hidden="true" />
      <div className="container mercadito-coming-soon-inner">
        <div
          className="mercadito-coming-soon-brand"
          aria-label="Mercadito Continental"
        >
          <Image
            className="mercadito-coming-soon-logo mercadito-coming-soon-logo-light"
            src="/images/brands/mercadito-continental.png"
            alt=""
            width={1518}
            height={356}
            priority
            sizes="(max-width: 760px) 82vw, 560px"
          />
          <Image
            className="mercadito-coming-soon-logo mercadito-coming-soon-logo-dark"
            src="/images/brands/mercadito-continental-dark.png"
            alt=""
            width={1518}
            height={356}
            priority
            sizes="(max-width: 760px) 82vw, 560px"
          />
        </div>

        <h1 id="mercadito-coming-soon-title">
          Estamos preparando algo especial.
        </h1>
        <p className="mercadito-coming-soon-copy">
          Muy pronto podrás encontrar promociones y repuestos para tu vehículo
          en Mercadito Continental.
        </p>

        <div className="mercadito-coming-soon-actions">
          <Link className="mercadito-coming-soon-secondary" href="/">
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}

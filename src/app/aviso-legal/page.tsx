import type { Metadata } from "next";

import { PromotionShell } from "../../components/promotion-shell";

import "../legal-pages.css";

export const metadata: Metadata = {
  title: "Aviso legal",
  description:
    "Condiciones de uso, propiedad intelectual y alcance del contenido visual de Continental Auto Parts SV.",
};

export default function LegalNoticePage() {
  return (
    <PromotionShell>
      <article className="legal-page legal-document">
        <header className="legal-hero legal-hero-notice">
          <div className="container legal-hero-inner">
            <h1>Aviso legal</h1>
            <p className="legal-updated">
              Última actualización:{" "}
              <time dateTime="2026-12-02">2 de diciembre de 2026</time>
            </p>
          </div>
        </header>

        <div className="container legal-layout">
          <nav className="legal-index" aria-label="Contenido del aviso legal">
            <p>En este aviso</p>
            <a href="#titularidad">Titularidad y alcance</a>
            <a href="#imagenes-ia">Imágenes generadas con IA</a>
            <a href="#marcas">Marcas y logotipos</a>
            <a href="#catalogo">Catálogo y cotizaciones</a>
            <a href="#propiedad">Propiedad intelectual</a>
            <a href="#enlaces">Enlaces externos</a>
            <a href="#responsabilidad">Responsabilidad</a>
            <a href="#ley">Ley aplicable</a>
          </nav>

          <div className="legal-content">
            <section id="titularidad">
              <p className="legal-section-number">01</p>
              <h2>Titularidad y alcance</h2>
              <p>
                Este sitio es operado por Continental Auto Parts SV y tiene como
                finalidad presentar información general sobre la empresa, sus
                líneas de producto, marcas comercializadas, promociones, canales
                de contacto y mecanismos para solicitar cotizaciones o compartir
                un perfil profesional.
              </p>
              <p>
                El acceso y uso del sitio implica la aceptación de este aviso,
                de la Política de privacidad y de las condiciones específicas
                que puedan acompañar una cotización, promoción o servicio. Si no
                estás de acuerdo, debes abstenerte de utilizar las funciones
                correspondientes.
              </p>
            </section>

            <section id="imagenes-ia">
              <p className="legal-section-number">02</p>
              <h2>
                Imágenes generadas o asistidas con inteligencia artificial
              </h2>
              <p>
                Las ilustraciones de categorías y subcategorías de productos se
                crearon con apoyo de herramientas de inteligencia artificial
                para facilitar la navegación y representar conceptos generales,
                como sistemas de frenos, suspensión, motor, transmisión o
                componentes eléctricos.
              </p>
              <p>
                Estas imágenes son exclusivamente referenciales. No constituyen
                fotografías de inventario, no garantizan la apariencia del
                repuesto disponible y no deben utilizarse para identificar una
                pieza, confirmar su autenticidad, determinar compatibilidad o
                atribuir su fabricación a una marca concreta. Cualquier texto,
                símbolo o forma que pudiera recordar accidentalmente a una marca
                o producto real no implica patrocinio, origen o correspondencia
                comercial.
              </p>
              <div className="legal-note legal-note-warning">
                <strong>
                  La imagen nunca sustituye la verificación técnica.
                </strong>
                <p>
                  La pieza correcta debe confirmarse mediante número de parte,
                  VIN o chasis, marca, modelo, año y demás datos técnicos
                  pertinentes. El equipo de Continental Auto Parts realizará la
                  validación disponible antes de confirmar una oferta.
                </p>
              </div>
            </section>

            <section id="marcas">
              <p className="legal-section-number">03</p>
              <h2>Marcas, logotipos y referencias comerciales</h2>
              <p>
                Las marcas, nombres comerciales y logotipos de fabricantes o
                proveedores mostrados en el sitio pertenecen a sus respectivos
                titulares. Se utilizan con fines identificativos e informativos
                para indicar marcas comercializadas, compatibilidades
                potenciales o áreas de especialización.
              </p>
              <p>
                Su presencia no transfiere derechos de propiedad intelectual a
                Continental Auto Parts SV ni implica, por sí sola,
                representación exclusiva, patrocinio o afiliación oficial. Las
                relaciones comerciales existentes se limitan a los términos
                expresamente acordados con cada proveedor o titular.
              </p>
            </section>

            <section id="catalogo">
              <p className="legal-section-number">04</p>
              <h2>Catálogo, compatibilidad y cotizaciones</h2>
              <p>
                Las categorías, descripciones, artículos del blog y demás
                contenidos del sitio son información general. No representan una
                lista completa de inventario ni garantizan disponibilidad,
                procedencia, precio, tiempo de entrega o compatibilidad con un
                vehículo específico.
              </p>
              <p>
                Enviar un formulario genera una solicitud con un número de
                referencia, pero no constituye una compra, reserva, contrato,
                aceptación de pedido ni obligación de venta. Las condiciones
                comerciales solo serán válidas cuando Continental Auto Parts las
                confirme expresamente por un canal autorizado.
              </p>
              <p>
                Las promociones están sujetas a vigencia, existencias y
                condiciones particulares. En caso de diferencia entre el sitio y
                una cotización formal, prevalecerá la información confirmada por
                el equipo autorizado, sin perjuicio de los derechos reconocidos
                por la legislación aplicable.
              </p>
            </section>

            <section id="propiedad">
              <p className="legal-section-number">05</p>
              <h2>Propiedad intelectual del sitio</h2>
              <p>
                Salvo los elementos pertenecientes a terceros, el diseño,
                código, estructura, textos, composiciones gráficas y materiales
                originales del sitio están protegidos por la normativa
                aplicable. No pueden copiarse, modificarse, distribuirse,
                publicarse ni explotarse con fines comerciales sin autorización
                previa y escrita.
              </p>
              <p>
                Se permite compartir enlaces públicos al sitio y realizar copias
                estrictamente necesarias para uso personal e informativo,
                siempre que no se altere el contenido ni se sugiera una relación
                comercial inexistente.
              </p>
            </section>

            <section id="enlaces">
              <p className="legal-section-number">06</p>
              <h2>Enlaces y servicios de terceros</h2>
              <p>
                El sitio puede incluir enlaces a redes sociales, mapas, WhatsApp
                u otros servicios externos. Al acceder a ellos abandonas el
                entorno controlado por Continental Auto Parts y quedas sujeto a
                sus propias condiciones y políticas. No controlamos su
                disponibilidad, seguridad ni contenido.
              </p>
            </section>

            <section id="responsabilidad">
              <p className="legal-section-number">07</p>
              <h2>Uso del sitio y responsabilidad</h2>
              <p>
                Procuramos mantener la información clara, actualizada y
                disponible, pero pueden existir errores, interrupciones, demoras
                o cambios de terceros. Dentro de los límites permitidos por la
                ley, Continental Auto Parts SV no responde por decisiones
                tomadas exclusivamente a partir de contenido ilustrativo o no
                confirmado.
              </p>
              <p>
                La persona usuaria debe proporcionar información veraz, utilizar
                los formularios de buena fe, abstenerse de introducir código
                malicioso o interferir con el servicio, y verificar la
                compatibilidad y condiciones finales antes de adquirir o
                instalar cualquier repuesto.
              </p>
              <p>
                Ninguna disposición de este aviso excluye garantías,
                obligaciones o derechos que no puedan limitarse conforme a la
                legislación salvadoreña.
              </p>
            </section>

            <section id="ley">
              <p className="legal-section-number">08</p>
              <h2>Actualizaciones, ley aplicable y contacto</h2>
              <p>
                Podemos actualizar este aviso para reflejar cambios en el sitio,
                en los servicios o en la normativa. La versión vigente será la
                publicada en esta página con su fecha de actualización.
              </p>
              <p>
                Este aviso se rige por las leyes de la República de El Salvador.
                Cualquier controversia se atenderá ante las autoridades
                competentes, respetando los mecanismos de protección al
                consumidor y demás normas obligatorias aplicables.
              </p>
              <p>
                Para consultas sobre este aviso escribe a{" "}
                <a href="mailto:contacto@continentalautopartssv.com">
                  contacto@continentalautopartssv.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </article>
    </PromotionShell>
  );
}

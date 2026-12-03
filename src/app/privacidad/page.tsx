import type { Metadata } from "next";

import { PromotionShell } from "../../components/promotion-shell";

import "../legal-pages.css";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Conoce qué datos trata Continental Auto Parts SV, para qué los utiliza y cómo puedes ejercer tus derechos.",
};

export default function PrivacyPage() {
  return (
    <PromotionShell>
      <article className="legal-page legal-document">
        <header className="legal-hero">
          <div className="container legal-hero-inner">
            <h1>Política de privacidad</h1>
            <p className="legal-updated">
              Última actualización:{" "}
              <time dateTime="2026-12-02">2 de diciembre de 2026</time>
            </p>
          </div>
        </header>

        <div className="container legal-layout">
          <nav className="legal-index" aria-label="Contenido de la política">
            <p>En esta política</p>
            <a href="#responsable">Responsable</a>
            <a href="#datos">Datos que tratamos</a>
            <a href="#finalidades">Para qué los utilizamos</a>
            <a href="#tratamiento">Cómo los tratamos</a>
            <a href="#proveedores">Proveedores y transferencias</a>
            <a href="#conservacion">Conservación</a>
            <a href="#derechos">Tus derechos</a>
            <a href="#contacto-privacidad">Contacto</a>
          </nav>

          <div className="legal-content">
            <section id="responsable">
              <p className="legal-section-number">01</p>
              <h2>Responsable del tratamiento</h2>
              <p>
                Continental Auto Parts SV es responsable del tratamiento de los
                datos personales que compartes mediante este sitio web. Para
                consultas relacionadas con privacidad puedes escribir a{" "}
                <a href="mailto:contacto@continentalautopartssv.com">
                  contacto@continentalautopartssv.com
                </a>
                .
              </p>
              <p>
                Esta política se interpreta conforme a la legislación aplicable
                en El Salvador, incluida la Ley para la Protección de Datos
                Personales y sus reformas vigentes.
              </p>
            </section>

            <section id="datos">
              <p className="legal-section-number">02</p>
              <h2>Datos que tratamos</h2>
              <p>
                El tipo de información depende de la gestión que solicites. No
                todos los formularios requieren los mismos datos.
              </p>
              <div className="legal-data-grid">
                <div>
                  <h3>Cotizaciones y pedidos</h3>
                  <p>
                    Nombre, correo electrónico, teléfono, repuestos solicitados,
                    marca, modelo y año del vehículo, VIN o chasis cuando lo
                    proporcionas, descripción de la necesidad y fotografías que
                    decidas adjuntar.
                  </p>
                </div>
                <div>
                  <h3>Solicitudes de empleo</h3>
                  <p>
                    Nombre y apellido, correo electrónico, teléfono, área de
                    interés, motivación y currículum en formato PDF.
                  </p>
                </div>
                <div>
                  <h3>Datos técnicos mínimos</h3>
                  <p>
                    La infraestructura que entrega el sitio puede procesar datos
                    técnicos indispensables para operar y proteger el servicio,
                    como fecha, hora, dirección IP, navegador y registros de
                    seguridad.
                  </p>
                </div>
                <div>
                  <h3>Preferencias del navegador</h3>
                  <p>
                    El tema visual, algunos ajustes de accesibilidad y la lista
                    temporal de repuestos se guardan localmente en tu navegador.
                    Estas preferencias no identifican por sí solas a una
                    persona.
                  </p>
                </div>
              </div>
              <div className="legal-note">
                <strong>Sin seguimiento publicitario.</strong>
                <p>
                  Actualmente este sitio no utiliza cookies publicitarias ni
                  herramientas de analítica de terceros. Si esto cambia,
                  actualizaremos esta política y aplicaremos los controles de
                  consentimiento que correspondan.
                </p>
              </div>
            </section>

            <section id="finalidades">
              <p className="legal-section-number">03</p>
              <h2>Para qué utilizamos tus datos</h2>
              <ul>
                <li>Recibir, identificar y responder tus consultas.</li>
                <li>
                  Preparar cotizaciones y revisar la compatibilidad del repuesto
                  solicitado con la información del vehículo.
                </li>
                <li>
                  Dar seguimiento a pedidos especiales y solicitudes de Línea
                  Comercial.
                </li>
                <li>
                  Enviarte una confirmación con el número único de tu solicitud.
                </li>
                <li>
                  Evaluar perfiles profesionales para procesos de selección
                  actuales o futuros autorizados por la persona candidata.
                </li>
                <li>
                  Prevenir abuso, envíos automatizados, fraude e incidentes de
                  seguridad.
                </li>
                <li>Cumplir obligaciones legales y atender reclamaciones.</li>
              </ul>
              <p>
                Tratamos la información con base en tu solicitud o
                consentimiento, en la necesidad de realizar gestiones previas a
                una posible relación comercial o laboral, y en las obligaciones
                o intereses legítimos reconocidos por la normativa aplicable.
              </p>
              <p>
                No utilizamos los datos enviados para tomar decisiones
                exclusivamente automatizadas que produzcan efectos legales sobre
                ti.
              </p>
            </section>

            <section id="tratamiento">
              <p className="legal-section-number">04</p>
              <h2>Cómo tratamos la información en el sitio</h2>
              <ol className="legal-process">
                <li>
                  <span>1</span>
                  <div>
                    <h3>Envío seguro del formulario</h3>
                    <p>
                      Los datos viajan al servicio del sitio para ser validados
                      y procesados. Los archivos se limitan por formato,
                      cantidad y tamaño.
                    </p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <h3>Entrega por correo electrónico</h3>
                    <p>
                      La información y los adjuntos se envían al buzón
                      autorizado de Continental Auto Parts mediante Resend.
                      También enviamos una confirmación a la dirección
                      proporcionada por ti.
                    </p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <h3>Revisión por el equipo correspondiente</h3>
                    <p>
                      Solo el personal que necesita atender la cotización,
                      pedido o proceso de selección debe acceder a la
                      información.
                    </p>
                  </div>
                </li>
              </ol>
              <p>
                La aplicación no crea por sí misma una base de datos de clientes
                con los formularios enviados. Sin embargo, los mensajes pueden
                permanecer en los buzones corporativos y en los sistemas
                técnicos de los proveedores durante el tiempo necesario para
                prestar el servicio, protegerlo y cumplir obligaciones
                aplicables.
              </p>
              <p>
                Sanity se utiliza para administrar contenido público del sitio,
                como publicaciones y promociones; los formularios descritos en
                esta política no se guardan en Sanity.
              </p>
            </section>

            <section id="proveedores">
              <p className="legal-section-number">05</p>
              <h2>Proveedores y transferencias</h2>
              <p>
                Para operar el sitio utilizamos proveedores tecnológicos, entre
                ellos Vercel para alojamiento e infraestructura, Resend para la
                entrega de correos y Sanity para la administración de contenido
                público. Estos proveedores procesan únicamente la información
                necesaria para prestar sus servicios y están sujetos a sus
                propias medidas de seguridad y condiciones de privacidad.
              </p>
              <p>
                Debido a la infraestructura global de estos servicios, cierta
                información puede ser procesada fuera de El Salvador. Procuramos
                utilizar proveedores reconocidos y limitar el tratamiento a lo
                necesario. No vendemos, alquilamos ni intercambiamos datos
                personales con fines comerciales.
              </p>
              <p>
                También podremos comunicar información cuando una autoridad
                competente lo requiera conforme a la ley o cuando sea necesario
                para proteger derechos, prevenir fraude o responder a un
                incidente de seguridad.
              </p>
            </section>

            <section id="conservacion">
              <p className="legal-section-number">06</p>
              <h2>Conservación y seguridad</h2>
              <p>
                Conservamos la información durante el tiempo razonablemente
                necesario para atender la gestión, mantener constancia de la
                comunicación, resolver reclamos y cumplir obligaciones legales.
                Los currículums se conservan solo mientras resulte pertinente
                para procesos de selección autorizados o hasta que solicites su
                eliminación, salvo que exista una obligación legal de
                conservarlos.
              </p>
              <p>
                Aplicamos controles técnicos y organizativos razonables para
                reducir riesgos de pérdida, uso indebido, alteración o acceso no
                autorizado. Ningún sistema conectado a internet puede garantizar
                seguridad absoluta; por ello revisamos y ajustamos las medidas
                de protección cuando resulta necesario.
              </p>
            </section>

            <section id="derechos">
              <p className="legal-section-number">07</p>
              <h2>Tus derechos</h2>
              <p>
                De acuerdo con la legislación aplicable, puedes solicitar acceso
                a tus datos, rectificación de información inexacta, eliminación
                o cancelación, oposición, limitación, portabilidad y olvido,
                cuando cada derecho resulte procedente.
              </p>
              <p>
                Para proteger tu información podremos pedir datos razonables que
                permitan verificar tu identidad y localizar la solicitud
                original. Responderemos conforme a los requisitos y plazos
                establecidos por la normativa vigente.
              </p>
              <p>
                Si compartiste información de otra persona, declaras que cuentas
                con autorización suficiente para hacerlo. Este sitio no está
                dirigido específicamente a menores de edad y no busca recopilar
                deliberadamente sus datos sin intervención de una persona adulta
                responsable.
              </p>
            </section>

            <section id="contacto-privacidad">
              <p className="legal-section-number">08</p>
              <h2>Solicitudes y contacto</h2>
              <p>
                Para ejercer tus derechos o hacer una consulta sobre el
                tratamiento de datos, escribe a{" "}
                <a href="mailto:contacto@continentalautopartssv.com">
                  contacto@continentalautopartssv.com
                </a>
                . Incluye una descripción clara de tu solicitud y, si lo tienes,
                el número de referencia recibido por correo.
              </p>
              <p>
                Podemos actualizar esta política para reflejar cambios legales,
                técnicos o en nuestros servicios. La versión vigente será
                siempre la publicada en esta página, junto con su fecha de
                actualización.
              </p>
            </section>
          </div>
        </div>
      </article>
    </PromotionShell>
  );
}

# Atlas del Gironès · Energía y vivienda

[Abrir la visualización](https://bouznakari.github.io/uoc-visualizacion-pra2/) · [Fuentes y condiciones de uso](DATA_LICENSES.md)

¿Qué pasa con la comparación entre pisos antiguos y más recientes si quitamos Girona capital? El atlas reúne los certificados energéticos de 2024 y 2025 de los 27 municipios del Gironès. Puedes comparar las calificaciones por antigüedad y tipo de vivienda y ver cómo se relacionan el aislamiento y la demanda de calefacción.

## Arranque local

Con Python 3 instalado, abre una terminal en la carpeta de `index.html` y ejecuta este comando.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre [la web local](http://127.0.0.1:8000/). El servidor carga los dos archivos de datos aunque el navegador bloquee su lectura al abrir directamente `index.html`. No se necesita conexión a internet para explorar la web. Los enlaces documentales externos requieren conexión.

## Archivos

- `index.html`, `estilo.css` y `atlas.js` contienen los capítulos, la presentación y la lógica de interacción.
- `onyar.svg` es una ilustración original de portada.
- `data/girones_municipios.geojson` contiene los límites municipales. `data/registro.json` reúne los resúmenes para cada selección.
- `.nojekyll` permite servir directamente estos archivos en GitHub Pages desde la raíz del repositorio.
- `LICENSE` y `DATA_LICENSES.md` distinguen la licencia del código de las condiciones de las fuentes.

## Cómo explorar el atlas

Prueba a pulsar el nombre de Salt en el mapa. Su ficha muestra 1.032 certificados. También puedes elegir el municipio con el teclado o en la lista. La selección se mantiene al cambiar de capítulo. Pulsa «Ver comarca» para volver al conjunto. En «Porcentaje F/G» se puede alternar entre energía primaria y emisiones desde el mapa o desde H1. Una franja recuerda los filtros activos en H1 y H2. «Quitar filtros» elimina la selección territorial, el motivo y las restricciones por capital y referencia. Conserva el grupo destacado, el modo del mapa, el indicador y el componente. «Restablecer todo» devuelve todas las vistas a la selección inicial.

En «Certificados», el mapa azul muestra inscripciones. En «Porcentaje F/G», los tonos cálidos representan la proporción de las dos peores letras sobre la base de H1. Por ejemplo, de las 1.032 inscripciones de Salt entran 810 en la comparación de energía primaria y 308 tienen una F o una G (38,0 %). La comarca incluye Salt y registra 1.708 de 5.625 (30,4 %). Al pulsar «Ver comarca» se recupera el resumen por periodos. Si falta un numerador por el umbral de 20 casos, se conserva el recuento y se omite el porcentaje del periodo afectado.

«Seguir un grupo en H1 y H2» permite elegir zona, vivienda y periodo y saltar a la misma combinación en las dos vistas. Las marcas indican qué grupo se está siguiendo. No se oculta el grupo del otro periodo ni se modifican las bases. Al cambiar de municipio o de indicador se actualizan las cifras. Las letras válidas de H1 y los pares válidos de H2 pueden corresponder a conjuntos distintos. «Sin destacar» quita la marca. Si se pueden calcular las dos correlaciones, debajo de los gráficos de H2 se comparan los pares, la correlación y la brecha mediana frente a HE1 para fachada y ventanas. En «Ventanas», sin filtros ni grupo destacado, el ejemplo de partida son los pisos de D2 construidos hasta 1979.

En H2, pasa el puntero por una celda para consultar el detalle o toca la celda para fijarlo. Con el teclado, activa «Explorar celdas» con Intro o espacio. Las flechas recorren los intervalos ocupados, ordenados por transmitancia y después por demanda. Inicio y Fin saltan a los extremos y Escape cierra el detalle. Las tablas desplegables contienen los recuentos y resúmenes de cada indicador.

Con el teclado puedes saltar el mapa e ir a la tabla de los 27 municipios. Si aparece una ficha al pasar el puntero por el mapa, Escape la cierra. Debajo de la lectura de H1 hay un enlace a la tabla de selección de los certificados.

## Descargar las tablas

Abre la tabla al final de Territorio, Calificaciones o Calefacción y pulsa el botón de descarga. El CSV municipal incluye los 27 municipios, aunque hayas seleccionado uno en el mapa. Las tablas de H1 y H2 recogen los ocho grupos del territorio seleccionado. Las columnas indican los filtros y el indicador o componente. Los archivos usan UTF-8, punto y coma como separador y coma decimal.

Una celda vacía indica que el dato no se muestra o no procede. Con menos de 20 casos se conserva el recuento y se omiten los porcentajes y los estadísticos del grupo. La correlación requiere al menos 50 pares y variación en ambas medidas. Los CSV se generan en el navegador y no contienen fichas individuales.

## Qué cambia al filtrar

En «Calificaciones», parte de «Restablecer todo» y mira las unifamiliares de C2. Al elegir «Alquiler», la diferencia entre periodos pasa de +14,0 a +4,2 puntos porcentuales. Si marcas también «Solo referencias catastrales no repetidas», queda en -0,5 puntos (37 de 97 frente a 17 de 44). La segunda base es reducida. La diferencia es demasiado pequeña para sostener que la pauta se haya invertido en el conjunto de las viviendas.

Para ver el efecto del motivo en «Calefacción», quita la restricción de referencias y mantén solo «Alquiler». En los pisos de hasta 1979, la correlación de fachada es 0,393 en C2 y 0,346 en D2. Con todos los motivos el orden era el contrario (0,260 y 0,305). Las unifamiliares quedan fuera de esa tabla comparativa porque en D2 faltan pares para calcular la correlación. Los recuentos se mantienen en los gráficos.

## Cómo se calculan las vistas

De las 7.839 inscripciones originales, una era de Vidreres. De las 7.838 restantes, 7.285 eran trámites de edificios existentes. Al limitar el uso a pisos y unifamiliares quedaron 6.665, al elegir C2 y D2 quedaron 6.660 y al seleccionar los dos periodos de construcción quedaron 5.625. Los dos indicadores de H1 tienen letra válida en todos esos casos. En H2 cada componente parte por separado de 5.625. En fachada se excluyeron 46 ceros y en ventanas, 46 ceros y cuatro valores de 99.999.999,99.

La repetición de una referencia se comprueba en el fichero original, antes de filtrar. En 141 de las 714 referencias repetidas hay más de una fecha de inscripción y más de un motivo normalizado. Por eso se cuentan certificados. El filtro de referencias no repetidas excluye todas las filas de cada referencia repetida, sin elegir una de ellas como representativa.

Cada clave de `cortes` combina territorio (código municipal, total, resto sin Girona o vacío), motivo y referencia única (0 o 1). Los ocho grupos siguen el orden C2 y D2, dentro de cada zona unifamiliar y piso en bloque, dentro de cada tipo hasta 1979 y 1980-2006. La página toma los estadísticos de la selección completa. Evita promediar medianas o correlaciones de municipios. Las celdas [i, j, n] agrupan U en intervalos de 0,25 y demanda en intervalos de 20 a partir de cero. Con menos de 20 casos solo se indican recuentos. La correlación requiere 50 pares y variación en ambos indicadores.

En H1 se comprueba la validez de la letra por indicador. La mediana y el rango intercuartílico corresponden a energía primaria no renovable en kWh/(m²·año) o a emisiones en kg CO₂/(m²·año), según la selección.

### Cómo comprobé las letras de C2

Las [tablas IV.1 y IV.3 de noviembre de 2015](https://cdn-portal-miteco-stage.adobecqms.net/content/dam/miteco/es/energia/files-1/Eficiencia/CertificacionEnergetica/DocumentosReconocidos/documentos-reconocidos/normativamodelosutilizacion/20151123-Calificacion-eficiencia-energetica-edificios.pdf#page=25) distinguen la vivienda unifamiliar de la vivienda en bloque. Para C2 peninsular, la F en energía primaria no renovable empieza en 272,5 y 212,9 kWh/(m²·año), respectivamente. Comparé el indicador con esos límites y comprobé si la letra registrada era F o G. En 21 de los 2.645 certificados de C2 el resultado difiere. En esos casos, la otra escala reproduce las letras de energía y emisiones. Los datos no explican el motivo. El atlas mantiene la letra y la tipología originales.

Como comprobación, repetí la comparación sin esos 21 certificados. Los pisos mantienen una mayor proporción de F y G y una mediana energética menor en ambos periodos. Con el filtro de referencias no repetidas, 13 de los 21 corresponden a viviendas construidas hasta 1979. Al apartarlos, quedan 363 de 699 pisos (51,9 %) y 131 de 354 unifamiliares (37,0 %) con F o G. Esta comprobación es independiente de los filtros de la web.

### Cómo se compara la envolvente

En H2, la mediana de U, la mediana de la diferencia U menos HE1 y la proporción estrictamente por encima de la referencia se calculan sobre los mismos pares válidos de cada grupo. La comparación es descriptiva y no evalúa el cumplimiento normativo. El eje de U es común de 0 a 6 W/(m²·K). La columna separada ≥6 conserva el intervalo de 6 a menos de 6,25. Las celdas incluyen el extremo inferior y excluyen el superior. Si un intervalo contiene la referencia, el inspector lo identifica sin atribuir todos sus casos a un mismo lado.

## Comprobaciones al explorar el atlas

- En H1, las brechas se calculan con las fracciones originales y se redondean al final. Las dos tipologías solo se comparan si las cuatro bases de la zona tienen al menos 20 casos. El comentario sobre energía primaria y letras F/G de C2 se comprueba para cada cohorte.
- El aviso del 98,0 % corresponde al conjunto comarcal inicial de pisos en D2. Al excluir la capital, el segundo recuento refleja los filtros activos. Sin más filtros quedan 17 y 31 certificados. Al seleccionar Salt quedan 3 y 4.
- En H2, «Comparar C2 y D2» muestra el coeficiente y el número de pares. Al filtrar las referencias repetidas, la tabla detallada indica cuántos pares quedan fuera en cada grupo. Se exige que la correlación se pueda estimar en ambas zonas para el mismo componente, periodo y tipo de vivienda. La tabla cambia al alternar fachada y ventanas.
- Las flechas, Inicio y Fin recorren las celdas únicamente con el inspector abierto de forma explícita. Una vista previa al pasar el puntero deja libre la navegación de la página.

## Procedencia

Los indicadores parten de los datos documentados en [Fuentes y licencias](DATA_LICENSES.md). La web distribuye agregados. El umbral de cobertura es descriptivo y no constituye una garantía de anonimato.

## Uso de inteligencia artificial

Durante la fase de diseño del Atlas del Gironès utilicé Gemini (Google) para explorar alternativas de representación visual, resolver dudas conceptuales y plantear prototipos de interacción. Las consultas se realizaron mediante ejemplos ficticios, sin facilitar registros individuales del conjunto de datos.

### Diseño del mapa territorial

**Objetivo.** Valorar diferentes formas de representar municipios con poca superficie y un número elevado de certificados.

**Prompt utilizado.**
¿Qué alternativas de diseño permitirían destacar municipios pequeños en un mapa comarcal sin distorsionar su superficie? Explica las ventajas y limitaciones de cada opción.

**Respuesta obtenida.** Gemini propuso utilizar símbolos proporcionales, etiquetas externas y líneas guía para facilitar la identificación de los municipios.

**Revisión y aplicación.** Valoré las alternativas teniendo en cuenta la distribución territorial del Gironès. Elegí los círculos proporcionales para facilitar la identificación de municipios como Salt y mantener la geometría original del mapa.

### Calificaciones energéticas y tamaño de las muestras (H1)

**Objetivo.** Explorar cómo comunicar las limitaciones de las comparaciones cuando hay pocos certificados disponibles.

**Prompt utilizado.**
¿Cómo podría distinguir visualmente una categoría con datos insuficientes de otra con una muestra reducida en un gráfico de barras, sin depender exclusivamente del color?

**Respuesta obtenida.** Gemini sugirió combinar tramas, contornos discontinuos y etiquetas explicativas para diferenciar ambos estados.

**Revisión y aplicación.** Adapté estas alternativas a los criterios de cobertura definidos para el análisis. Comprobé su funcionamiento al excluir Girona capital, cuando los pisos de D2 quedan con 17 certificados del primer periodo y 31 del segundo.

### Aislamiento y demanda de calefacción (H2)

**Objetivo.** Comparar alternativas para representar la relación entre transmitancia térmica y demanda de calefacción.

**Prompt utilizado.**
¿Qué ventajas e inconvenientes presenta un gráfico de dispersión frente a una representación mediante celdas agrupadas cuando existe una concentración elevada de observaciones superpuestas?

**Respuesta obtenida.** Gemini explicó las diferencias entre ambas representaciones y propuso explorar la agrupación por intervalos para facilitar la lectura de las zonas con mayor concentración de casos.

**Revisión y aplicación.** Evalué la propuesta atendiendo a la distribución de las observaciones y a la necesidad de comparar grupos con tamaños diferentes. Opté por representar los datos mediante celdas y mostrar tanto el número de casos como su porcentaje dentro del grupo.

### Interactividad y accesibilidad

**Objetivo.** Explorar alternativas de navegación que permitieran consultar los gráficos sin depender del ratón.

**Prompt utilizado.**
Propón un prototipo conceptual de navegación mediante teclado para una visualización interactiva basada en celdas. Describe cómo consultar los valores y desplazarse entre observaciones.

**Respuesta obtenida.** Gemini propuso utilizar las flechas de dirección, indicadores de foco visibles y tablas alternativas para consultar los valores representados.

**Revisión y aplicación.** Adapté la propuesta al inspector de celdas y comprobé el desplazamiento mediante teclado, la visibilidad del foco y el acceso a las tablas de datos.

### Organización de la presentación

**Objetivo.** Explorar diferentes recorridos narrativos para presentar la visualización dentro del tiempo disponible.

**Prompt utilizado.**
Propón distintas estructuras narrativas para presentar en cinco minutos una visualización interactiva sobre vivienda y eficiencia energética, sin redactar el guion ni formular conclusiones.

**Respuesta obtenida.** Gemini planteó comenzar con una pregunta concreta, introducir progresivamente las interacciones y terminar explicando las limitaciones del análisis.

**Revisión y aplicación.** Organicé la presentación alrededor de la comparación entre viviendas de distintas épocas y del efecto de excluir Girona capital. Seleccioné las interacciones que permitían explicar los resultados y preparé la exposición oral.

## Referencias bibliográficas

### Fuentes de datos y cartografía

- Institut Cartogràfic i Geològic de Catalunya. (2026). *Divisions administratives* [Mapa, escala 1:250.000]. [ICGC](https://www.icgc.cat/ca/Geoinformacio-i-mapes/Dades-i-productes/Geoinformacio-cartografica/Divisions-administratives).
- Institut Català d’Energia. (s. f.). *Informe de la despesa energètica de l’edifici*. [Generalitat de Catalunya](https://icaen.gencat.cat/ca/energia/usos_energia/Antic_edificis-carpeta/page/informe-de-la-despesa-energetica-de-ledifici/).
- Institut Català d’Energia. (2026, 2 de noviembre). *Certificats d’eficiència energètica d’edificis* [Conjunto de datos]. Dades Obertes de Catalunya. Recuperado el 4 de noviembre de 2026 de [Dades Obertes](https://analisi.transparenciacatalunya.cat/d/j6ii-t3w2).
- Institut d’Estadística de Catalunya. (s. f.-a). *Codis territorials i d’entitats. Municipis a 1 de gener de 2024* [Tabla]. [Idescat](https://www.idescat.cat/codis/?id=50&n=9&var=1&lang=es&t=01-01-2024).
- Institut d’Estadística de Catalunya. (s. f.-b). *Codis territorials i d’entitats. Municipis a 1 de gener de 2025* [Tabla]. [Idescat](https://www.idescat.cat/codis/?id=50&n=9&var=1&lang=es&t=01-01-2025).

### Referencias técnicas y normativas

- *Calificación de la eficiencia energética de los edificios*. (2015, noviembre). Versión 1.1. Anexo IV, tablas IV.1 y IV.3. [Documento reconocido para la certificación energética de edificios](https://cdn-portal-miteco-stage.adobecqms.net/content/dam/miteco/es/energia/files-1/Eficiencia/CertificacionEnergetica/DocumentosReconocidos/documentos-reconocidos/normativamodelosutilizacion/20151123-Calificacion-eficiencia-energetica-edificios.pdf#page=25).
- Ministerio de Vivienda y Agenda Urbana. (2022, 14 de junio). *Documento básico HE. Ahorro de energía* [Texto consolidado]. [Código Técnico de la Edificación](https://www.codigotecnico.org/pdf/Documentos/HE/DBHE.pdf).
- *Real Decreto 390/2021, de 1 de junio, por el que se aprueba el procedimiento básico para la certificación de la eficiencia energética de los edificios*. Boletín Oficial del Estado. [BOE](https://www.boe.es/eli/es/rd/2021/06/01/390).

### Herramientas de inteligencia artificial generativa

- Google. (2026). *Gemini* [Modelo de inteligencia artificial generativa]. https://gemini.google.com/

Las consultas realizadas, sus objetivos, las respuestas obtenidas y el proceso de revisión se detallan en el apartado «Uso de inteligencia artificial» de este documento.

## Licencias

El código fuente se distribuye bajo [licencia MIT](LICENSE). Los datos y la cartografía conservan las condiciones de reutilización establecidas por sus respectivos organismos de origen, detalladas en [Fuentes y licencias](DATA_LICENSES.md).

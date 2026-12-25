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

Código bajo [licencia MIT](LICENSE).

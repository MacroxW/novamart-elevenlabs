# NovaMart · Next.js y ElevenLabs

Página de ayuda con el widget de Lina y un backend de laboratorio para el hackathon. Los pedidos y cuentas son ficticios. Los cambios de dirección se simulan y no se guardan.

## Ejecutar en local

1. Usá Node.js 22.18 o posterior. Desde esta carpeta ejecutá `npm install`.
2. Copiá `.env.example` a `.env.local`. Generá dos valores distintos con este comando y poné uno en cada variable de secretos.

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Ejecutá `npm run dev` y abrí `http://localhost:3000`. `npm test` corre las pruebas con Node.js, y `npm run build` compila el sitio.

## Publicar en Vercel

1. Subí **esta carpeta de la aplicación** a un repositorio Git. No subas `.env.local`, el video ni las otras piezas del material de entrega.
2. En Vercel, importá el repositorio, elegí el preset **Next.js** y usá la carpeta que contiene `package.json` como raíz.
3. Agregá `NOVAMART_WEBHOOK_SECRET` y `NOVAMART_VERIFICATION_SECRET` como variables de entorno de servidor. Podés dejar `NOVAMART_AGENT_ID` vacío para usar el ID de Lina ya incluido. Desplegá y copiá la URL pública con HTTPS.
4. En ElevenLabs configurá el widget y permití el dominio de Vercel en la lista de dominios del agente. Si habilitás el widget público, usá solo el agente y los datos ficticios del laboratorio. La página integra el widget oficial y no sube ni publica por sí sola la configuración de ElevenLabs.

## Conectar ElevenLabs con el backend desplegado

Usá esta configuración en copias de tus herramientas de NovaMart. Evitá editar las herramientas del evento compartidas con otras mesas. Conservá el acceso a lectura y escritura dentro del procedimiento estructurado.

1. Configurá `Authorization: Bearer <NOVAMART_WEBHOOK_SECRET>` con un secreto del workspace de ElevenLabs y `Content-Type: application/json` en los tres webhooks. El secreto de firma `NOVAMART_VERIFICATION_SECRET` queda solo en Vercel.
2. Actualizá la herramienta de verificación para hacer POST a `/api/verify_identity`. El cuerpo lleva `account_number` y `postal_code` (`postcode` también se acepta). Conservá la asignación `success` → `auth_ok`. Agregá las asignaciones `verification_token` → `verification_token` y `account_number` → `novamart_verified_account`. La verificación devuelve HTTP 200 con `success: false` para datos que no coinciden. La condición de acceso debe seguir evaluando el booleano `auth_ok`.
3. Apuntá `novamart_lookup_order` a `/api/lookup_order`. Enviá `order_id` y `verification_token`. Para el token, elegí el tipo **Variable dinámica** y referenciá la salida del paso anterior. Conservá la asignación `status` → `novamart_order_status`.
4. Apuntá la herramienta de escritura a `/api/update_shipping_address`. Enviá `account_number` desde `novamart_verified_account`, `verification_token` desde la variable de verificación y también `order_id` y `new_address`. Conservá el requisito de pedido pendiente y la confirmación en un nuevo turno dentro del procedimiento. El backend vuelve a verificar la identidad y titularidad, y rechaza pedidos que ya no están pendientes.
5. Si se vence el token de cinco minutos, el backend devuelve `verification_required`. Pedí iniciar una nueva verificación. Nunca leas el token, el código postal ni la dirección completa en la conversación.
6. Probá por separado el widget, el caso `12345` enviado, el caso `67890` pendiente y un pedido de otra cuenta. En el registro de herramientas, confirmá que una consulta o cambio ocurre después de la verificación y que los datos reportados coinciden con la respuesta del webhook.

| Cuenta ficticia | Código postal | Pedidos |
| --- | --- | --- |
| `10000001` | `94107` | `12345` enviado, `67890` en procesamiento |
| `10000002` | `10001` | Sin pedidos de la demo. Sirve para probar titularidad |

Las fechas de entrega de prueba reproducen fixtures del laboratorio. Este proyecto no se ha conectado al agente ni publica nada por sí mismo.

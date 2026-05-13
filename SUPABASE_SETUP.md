Instrucciones para crear tablas y seed en Supabase

1) Abrir la consola de Supabase -> SQL Editor
2) Crear un nuevo query y pegar el contenido de create_tables_and_seed.sql (archivo en la raiz del proyecto)
3) Ejecutar el query. Esto creara las tablas y añadira un registro inicial en visor_config y admin_users si las tablas estaban vacias.

Variables de entorno en el proyecto (no commitear .env.local):
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tu-anon-key>

Después de ejecutar el SQL en Supabase:
- Reiniciar la app: npm run dev
- Si quieres que ejecute el seed desde local usando la client JS, responde "crear script local" y lo creo.

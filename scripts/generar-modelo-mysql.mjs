// Convierte el DDL de SQL Server (base-de-datos/DDL) en un script de MySQL
// para abrir el modelo en MySQL Workbench:
//   Archivo > Import > Reverse Engineer MySQL Create Script...
// Uso: node scripts/generar-modelo-mysql.mjs
// Salida: documentacion/modelo/modelo-mysql-workbench.sql
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const carpeta = path.join(raiz, 'base-de-datos', 'DDL');
const salida = path.join(raiz, 'documentacion', 'modelo', 'modelo-mysql-workbench.sql');

const tipo = (t) =>
  t
    .replace(/^NVARCHAR\(MAX\)$/i, 'TEXT')
    .replace(/^NVARCHAR/i, 'VARCHAR')
    .replace(/^NCHAR/i, 'CHAR')
    .replace(/^DATETIME2\(\d\)$/i, 'DATETIME')
    .replace(/^NUMERIC/i, 'DECIMAL')
    .replace(/^BIT$/i, 'TINYINT(1)');

const texto = (s) => s.replace(/'/g, "''");
const tablas = [];
const archivos = readdirSync(carpeta).filter((f) => /^\d{3}_.+\.sql$/.test(f) && !f.startsWith('000')).sort();

// Lo que va fuera del CREATE TABLE: índices únicos filtrados (en MySQL un
// UNIQUE ya acepta varios NULL) y llaves foráneas con ALTER TABLE.
const unicos = {};
const alteraciones = [];
for (const archivo of archivos) {
  const sql = readFileSync(path.join(carpeta, archivo), 'utf-8');
  for (const u of sql.matchAll(/CREATE UNIQUE INDEX (\w+) ON dbo\.(\w+) \(([^)]+)\)/g)) {
    (unicos[u[2]] ??= []).push(`  UNIQUE INDEX ${u[1]} (${u[3]})`);
  }
  for (const a of sql.matchAll(/ALTER TABLE dbo\.(\w+) ADD CONSTRAINT (\w+) FOREIGN KEY \(([^)]+)\) REFERENCES dbo\.(\w+) \(([^)]+)\)/g)) {
    alteraciones.push(`ALTER TABLE ${a[1]} ADD CONSTRAINT ${a[2]} FOREIGN KEY (${a[3]}) REFERENCES ${a[4]} (${a[5]});`);
  }
}

for (const archivo of archivos) {
  const sql = readFileSync(path.join(carpeta, archivo), 'utf-8');
  const m = /CREATE TABLE dbo\.(\w+) \(([\s\S]*?)\n\);/.exec(sql);
  if (!m) continue;
  const [, nombre, cuerpo] = m;
  const comentarios = {};
  let comentarioTabla = '';
  for (const c of sql.matchAll(/@value = N'((?:[^']|'')*)'[^;]*@level1name = N'(\w+)'(?:, @level2type = N'COLUMN', @level2name = N'(\w+)')?/g)) {
    if (c[3]) comentarios[c[3]] = c[1].replace(/''/g, "'");
    else comentarioTabla = c[1].replace(/''/g, "'");
  }

  const lineas = [];
  for (const cruda of cuerpo.split('\n').map((l) => l.trim().replace(/,$/, '')).filter(Boolean)) {
    if (cruda.startsWith('CONSTRAINT')) {
      const pk = /CONSTRAINT (\w+) PRIMARY KEY \(([^)]+)\)/.exec(cruda);
      const uq = /CONSTRAINT (\w+) UNIQUE \(([^)]+)\)/.exec(cruda);
      const fk = /CONSTRAINT (\w+) FOREIGN KEY \(([^)]+)\) REFERENCES dbo\.(\w+) \(([^)]+)\)/.exec(cruda);
      const ck = /CONSTRAINT (\w+) CHECK \((.+)\)$/.exec(cruda);
      if (pk) lineas.push(`  PRIMARY KEY (${pk[2]})`);
      else if (uq) lineas.push(`  UNIQUE INDEX ${uq[1]} (${uq[2]})`);
      else if (fk) lineas.push(`  CONSTRAINT ${fk[1]} FOREIGN KEY (${fk[2]}) REFERENCES ${fk[3]} (${fk[4]})`);
      else if (ck) lineas.push(`  CONSTRAINT ${ck[1]} CHECK (${ck[2].replace(/N'/g, "'")})`);
      continue;
    }
    const col = /^(\w+) (\w+(?:\([\w, ]+\))?)(.*)$/.exec(cruda);
    if (!col) continue;
    const [, campo, tipoSql, resto] = col;
    let def = `  ${campo} ${tipo(tipoSql)}`;
    def += /NOT NULL/i.test(resto) ? ' NOT NULL' : ' NULL';
    if (/IDENTITY/i.test(resto)) def += ' AUTO_INCREMENT';
    const porDefecto = /DEFAULT (.+)$/i.exec(resto)?.[1]?.trim();
    if (porDefecto) {
      const valor = /GETDATE\(\)/i.test(porDefecto)
        ? (tipo(tipoSql) === 'DATE' ? null : 'CURRENT_TIMESTAMP')
        : porDefecto.replace(/^N'/, "'").replace(/^\((.*)\)$/, '$1');
      if (valor) def += ` DEFAULT ${valor}`;
    }
    if (comentarios[campo]) def += ` COMMENT '${texto(comentarios[campo])}'`;
    lineas.push(def);
  }
  const pk = lineas.findIndex((l) => l.startsWith('  PRIMARY KEY'));
  lineas.splice(pk + 1, 0, ...(unicos[nombre] ?? []));
  tablas.push(
    `CREATE TABLE ${nombre} (\n${lineas.join(',\n')}\n) ENGINE = InnoDB${comentarioTabla ? ` COMMENT = '${texto(comentarioTabla)}'` : ''};`,
  );
}

const cabecera = `-- Modelo relacional de Mucho Texto (${tablas.length} tablas) para MySQL Workbench.
-- Generado desde base-de-datos/DDL (SQL Server) con scripts/generar-modelo-mysql.mjs.
-- Abrir en MySQL Workbench: File > Import > Reverse Engineer MySQL Create Script.
-- Solo sirve para dibujar el modelo; la base real es SQL Server.
SET FOREIGN_KEY_CHECKS = 0;
CREATE SCHEMA IF NOT EXISTS biblioteca_libreria DEFAULT CHARACTER SET utf8mb4;
USE biblioteca_libreria;
`;
mkdirSync(path.dirname(salida), { recursive: true });
const extra = alteraciones.length ? `\n\n${alteraciones.join('\n')}` : '';
writeFileSync(salida, `${cabecera}\n${tablas.join('\n\n')}${extra}\n\nSET FOREIGN_KEY_CHECKS = 1;\n`, 'utf-8');
console.log(`${tablas.length} tablas → ${path.relative(raiz, salida)}`);

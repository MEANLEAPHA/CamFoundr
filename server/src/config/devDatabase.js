const fs = require('fs');
const path = require('path');
const { seedData } = require('./seedData');

const DB_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DB_DIR, 'dev_db.json');

class DevDatabase {
  constructor() {
    this.data = {};
    this.init();
  }

  init() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(raw);
        // Ensure all required tables and relations exist
        for (const [table, rows] of Object.entries(seedData)) {
          if (!this.data[table] || !Array.isArray(this.data[table]) || this.data[table].length === 0) {
            this.data[table] = JSON.parse(JSON.stringify(rows));
          }
        }
      } else {
        this.data = JSON.parse(JSON.stringify(seedData));
        this.save();
      }
    } catch (err) {
      console.warn("⚠️ Failed reading dev_db.json, reinitializing from seed data:", err.message);
      this.data = JSON.parse(JSON.stringify(seedData));
      this.save();
    }
  }

  save() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error("❌ Failed saving dev_db.json:", err.message);
    }
  }

  getTable(name) {
    const key = name.toLowerCase().trim();
    if (!this.data[key]) {
      this.data[key] = [];
    }
    return this.data[key];
  }

  async query(text, values = []) {
    const sql = typeof text === 'string' ? text : text?.text || '';
    const cleanSql = sql.replace(/\s+/g, ' ').trim();
    const upper = cleanSql.toUpperCase();

    // 1. Table schema queries (e.g. SELECT table_name FROM information_schema.tables)
    if (upper.includes('INFORMATION_SCHEMA.TABLES')) {
      const tables = Object.keys(this.data).map(t => ({ table_name: t }));
      return { rows: tables, rowCount: tables.length };
    }

    // 2. DDL queries: CREATE TABLE / ALTER TABLE
    if (upper.startsWith('CREATE TABLE') || upper.startsWith('ALTER TABLE') || upper.startsWith('CREATE INDEX')) {
      const match = cleanSql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)/i);
      if (match && match[1]) {
        this.getTable(match[1]);
        this.save();
      }
      return { rows: [], rowCount: 0 };
    }

    // 3. Simple health check: SELECT NOW()
    if (upper.startsWith('SELECT NOW()') && !upper.includes('FROM')) {
      return { rows: [{ now: new Date().toISOString(), db: 'dev_database' }], rowCount: 1 };
    }

    // 4. STATS AGGREGATE QUERIES (Dashboard KPIs with multiple COUNT(*) FILTER)
    if (upper.includes('FROM USERS') && upper.includes('COUNT(*) FILTER')) {
      const users = this.getTable('users');
      const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
      const total = users.length;
      const banned = users.filter(u => u.is_banned).length;
      const newWeek = users.filter(u => u.created_at >= sevenDaysAgo).length;
      return { rows: [{ total_users: total, banned_users: banned, new_users_week: newWeek }], rowCount: 1 };
    }

    if (upper.includes('FROM POSTS') && upper.includes('COUNT(*) FILTER')) {
      const posts = this.getTable('posts');
      return {
        rows: [{
          total_posts: posts.length,
          active_posts: posts.filter(p => !p.is_deleted).length,
          deleted_posts: posts.filter(p => p.is_deleted).length,
          content_posts: posts.filter(p => p.post_type === 'content').length,
          confession_posts: posts.filter(p => p.post_type === 'confession').length,
          question_posts: posts.filter(p => p.post_type === 'question').length,
        }],
        rowCount: 1
      };
    }

    if (upper.includes('FROM BLOGS') && upper.includes('COUNT(*) FILTER')) {
      const blogs = this.getTable('blogs');
      return {
        rows: [{
          total_blogs: blogs.length,
          pending_blogs: blogs.filter(b => b.status === 'pending').length,
          published_blogs: blogs.filter(b => b.status === 'published').length,
          rejected_blogs: blogs.filter(b => b.status === 'rejected').length,
          draft_blogs: blogs.filter(b => b.status === 'draft').length,
        }],
        rowCount: 1
      };
    }

    if (upper.includes('FROM EVENTS') && upper.includes('COUNT(*) FILTER')) {
      const events = this.getTable('events');
      return {
        rows: [{
          total_events: events.length,
          upcoming_events: events.filter(e => e.status === 'upcoming').length,
        }],
        rowCount: 1
      };
    }

    // 5. INSERT QUERY
    if (upper.startsWith('INSERT INTO')) {
      return this.handleInsert(cleanSql, values);
    }

    // 6. UPDATE QUERY
    if (upper.startsWith('UPDATE')) {
      return this.handleUpdate(cleanSql, values);
    }

    // 7. DELETE QUERY
    if (upper.startsWith('DELETE FROM')) {
      return this.handleDelete(cleanSql, values);
    }

    // 8. SELECT QUERY
    if (upper.startsWith('SELECT')) {
      return this.handleSelect(cleanSql, values);
    }

    return { rows: [], rowCount: 0 };
  }

  handleInsert(sql, values) {
    const tableMatch = sql.match(/INSERT\s+INTO\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    if (!tableMatch) return { rows: [], rowCount: 0 };

    const tableName = tableMatch[1].toLowerCase();
    const columns = tableMatch[2].split(',').map(c => c.trim().toLowerCase());
    const valPlaceholders = tableMatch[3].split(',').map(v => v.trim());

    const table = this.getTable(tableName);
    const newRow = {};

    columns.forEach((col, idx) => {
      const ph = valPlaceholders[idx];
      if (!ph) return;

      if (ph.startsWith('$')) {
        const valIndex = parseInt(ph.slice(1), 10) - 1;
        newRow[col] = values[valIndex] !== undefined ? values[valIndex] : null;
      } else if (ph.toUpperCase() === 'NOW()') {
        newRow[col] = new Date().toISOString();
      } else if (ph.startsWith("'") && ph.endsWith("'")) {
        newRow[col] = ph.slice(1, -1);
      } else if (!isNaN(Number(ph))) {
        newRow[col] = Number(ph);
      } else if (ph.toUpperCase() === 'NULL') {
        newRow[col] = null;
      } else {
        newRow[col] = ph;
      }
    });

    // Auto-generate ID if not specified
    if (!newRow.id) {
      const maxId = table.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0);
      newRow.id = maxId + 1;
    }

    if (!newRow.created_at) {
      newRow.created_at = new Date().toISOString();
    }

    table.push(newRow);
    this.save();

    return { rows: [newRow], rowCount: 1 };
  }

  handleUpdate(sql, values) {
    const tableMatch = sql.match(/UPDATE\s+([a-zA-Z0-9_]+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+?))?(?:\s+RETURNING\s+.+)?$/i);
    if (!tableMatch) return { rows: [], rowCount: 0 };

    const tableName = tableMatch[1].toLowerCase();
    const setClause = tableMatch[2];
    const whereClause = tableMatch[3] || '';

    const table = this.getTable(tableName);
    const updatedRows = [];

    // Parse set assignments
    const assignments = setClause.split(',').map(s => s.trim());
    const updates = {};

    assignments.forEach(assign => {
      const [col, val] = assign.split('=').map(x => x.trim());
      if (!col || !val) return;

      const colKey = col.toLowerCase();
      if (val.startsWith('$')) {
        const valIndex = parseInt(val.slice(1), 10) - 1;
        updates[colKey] = values[valIndex];
      } else if (val.toUpperCase() === 'NOW()') {
        updates[colKey] = new Date().toISOString();
      } else if (val.startsWith("'") && val.endsWith("'")) {
        updates[colKey] = val.slice(1, -1);
      } else if (val.toUpperCase() === 'TRUE') {
        updates[colKey] = true;
      } else if (val.toUpperCase() === 'FALSE') {
        updates[colKey] = false;
      } else if (!isNaN(Number(val))) {
        updates[colKey] = Number(val);
      } else {
        updates[colKey] = val;
      }
    });

    // Match rows
    table.forEach(row => {
      if (this.rowMatchesWhere(row, whereClause, values)) {
        Object.assign(row, updates);
        updatedRows.push(row);
      }
    });

    this.save();
    return { rows: updatedRows, rowCount: updatedRows.length };
  }

  handleDelete(sql, values) {
    const match = sql.match(/DELETE\s+FROM\s+([a-zA-Z0-9_]+)(?:\s+WHERE\s+(.+?))?(?:\s+RETURNING\s+.+)?$/i);
    if (!match) return { rows: [], rowCount: 0 };

    const tableName = match[1].toLowerCase();
    const whereClause = match[2] || '';

    const table = this.getTable(tableName);
    const initialLen = table.length;
    const remaining = table.filter(row => !this.rowMatchesWhere(row, whereClause, values));

    this.data[tableName] = remaining;
    this.save();

    const deletedCount = initialLen - remaining.length;
    return { rows: [{ id: 1 }], rowCount: deletedCount };
  }

  handleSelect(sql, values) {
    const fromMatch = sql.match(/FROM\s+([a-zA-Z0-9_]+)(?:\s+([a-zA-Z0-9_]+))?/i);
    if (!fromMatch) return { rows: [], rowCount: 0 };

    const tableName = fromMatch[1].toLowerCase();
    const tableAlias = fromMatch[2] ? fromMatch[2].toLowerCase() : null;
    let rows = [...this.getTable(tableName)];

    // Left join author/user details if needed
    if (tableName === 'blogs' || tableName === 'posts') {
      const users = this.getTable('users');
      rows = rows.map(r => {
        const authorId = r.author_id || r.user_id;
        const u = users.find(user => Number(user.id) === Number(authorId));
        const tagsStr = Array.isArray(r.tags) ? r.tags.join(',') : (r.tags || '');
        return {
          ...r,
          author: u ? u.username : 'CamFoundr Contributor',
          author_email: u ? u.email : null,
          username: u ? u.username : 'CamFoundr Contributor',
          avatar_url: u ? u.avatar_url : null,
          tags: tagsStr,
          likes_count: Number(r.likes_count) || 0,
          comments_count: Number(r.comments_count) || 0,
          answers_count: Number(r.answers_count) || 0,
          views_count: Number(r.views_count) || 0,
        };
      });
    }

    if (tableName === 'reports') {
      const users = this.getTable('users');
      const posts = this.getTable('posts');
      rows = rows.map(r => {
        const u = users.find(user => Number(user.id) === Number(r.reporter_id));
        const p = posts.find(post => Number(post.id) === Number(r.post_id));
        return {
          ...r,
          reporter_username: u ? u.username : `user_${r.reporter_id}`,
          content_title: p ? (p.content_title || p.confession_title || p.question_title) : null,
          post_type: p ? p.post_type : 'content',
        };
      });
    }

    // WHERE clause
    const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER\s+BY|\s+GROUP\s+BY|\s+LIMIT|\s*$)/i);
    if (whereMatch) {
      const whereClause = whereMatch[1];
      rows = rows.filter(r => this.rowMatchesWhere(r, whereClause, values, tableAlias));
    }

    // COUNT(*) Query
    if (sql.toUpperCase().includes('COUNT(*)') && !sql.toUpperCase().includes('GROUP BY')) {
      const countMatch = sql.match(/COUNT\(\*\)(?:::INT)?\s+(?:AS\s+)?([a-zA-Z0-9_]+)/i);
      const alias = countMatch ? countMatch[1] : 'count';
      return { rows: [{ [alias]: rows.length }], rowCount: 1 };
    }

    // ORDER BY
    const orderMatch = sql.match(/ORDER\s+BY\s+(.+?)(?:\s+LIMIT|\s+OFFSET|\s*$)/i);
    if (orderMatch) {
      const orderExpr = orderMatch[1];

      // Special support for array_position($2::int[], p.id)
      if (orderExpr.toLowerCase().includes('array_position')) {
        const idArray = values.find(v => Array.isArray(v));
        if (idArray) {
          const posMap = new Map(idArray.map((id, idx) => [String(id), idx]));
          rows.sort((a, b) => {
            const pA = posMap.has(String(a.id)) ? posMap.get(String(a.id)) : 9999;
            const pB = posMap.has(String(b.id)) ? posMap.get(String(b.id)) : 9999;
            return pA - pB;
          });
        }
      } else {
        const desc = orderExpr.toUpperCase().includes('DESC');
        const field = orderExpr.replace(/CASE[\s\S]+?END/i, '')
                              .replace(/ASC|DESC/gi, '')
                              .replace(/[a-zA-Z0-9_]+\./, '')
                              .trim() || 'created_at';

        rows.sort((a, b) => {
          const valA = a[field] || '';
          const valB = b[field] || '';
          if (valA < valB) return desc ? 1 : -1;
          if (valA > valB) return desc ? -1 : 1;
          return 0;
        });
      }
    }

    // LIMIT & OFFSET
    let limit = rows.length;
    let offset = 0;

    const limitMatch = sql.match(/LIMIT\s+(\$[0-9]+|[0-9]+)/i);
    if (limitMatch) {
      const l = limitMatch[1];
      if (l.startsWith('$')) {
        const idx = parseInt(l.slice(1), 10) - 1;
        limit = parseInt(values[idx], 10) || limit;
      } else {
        limit = parseInt(l, 10) || limit;
      }
    }

    const offsetMatch = sql.match(/OFFSET\s+(\$[0-9]+|[0-9]+)/i);
    if (offsetMatch) {
      const o = offsetMatch[1];
      if (o.startsWith('$')) {
        const idx = parseInt(o.slice(1), 10) - 1;
        offset = parseInt(values[idx], 10) || 0;
      } else {
        offset = parseInt(o, 10) || 0;
      }
    }

    const sliced = rows.slice(offset, offset + limit);

    // Attach active ban info to user rows if requested
    if (tableName === 'users') {
      const bans = this.getTable('user_bans');
      sliced.forEach(u => {
        const ban = bans.find(b => Number(b.user_id) === Number(u.id) && b.status === 'banned');
        u.is_banned = Boolean(ban || u.is_banned);
        u.ban_reason = ban ? ban.reason : null;
      });
    }

    return { rows: sliced, rowCount: sliced.length };
  }

  rowMatchesWhere(row, whereClause, values, tableAlias = null) {
    if (!whereClause || whereClause.trim() === '1=1') return true;

    // Split on AND
    const conditions = whereClause.split(/\s+AND\s+/i);

    return conditions.every(cond => {
      let c = cond.trim();
      if (!c || c === '1=1') return true;

      // Safely strip outer enclosing parentheses if they enclose the entire condition
      if (c.startsWith('(') && c.endsWith(')')) {
        const inner = c.slice(1, -1);
        let depth = 0;
        let canStrip = true;
        for (let i = 0; i < inner.length; i++) {
          if (inner[i] === '(') depth++;
          else if (inner[i] === ')') {
            depth--;
            if (depth < 0) { canStrip = false; break; }
          }
        }
        if (canStrip && depth === 0) {
          c = inner.trim();
        }
      }

      // 1. Handle ANY clause: col = ANY($1) or p.id = ANY($1) or post_id = ANY($1)
      const anyMatch = c.match(/(?:lower\()?(?:[a-zA-Z0-9_]+\.)?([a-zA-Z0-9_]+)\)?\s*=\s*ANY\s*\(\s*(?:\$([0-9]+)|array\[(.*?)\])\s*\)?/i);
      if (anyMatch) {
        const col = anyMatch[1].toLowerCase();
        const paramIdx = parseInt(anyMatch[2], 10) - 1;
        const targetList = values[paramIdx];
        if (Array.isArray(targetList)) {
          const rowVal = row[col];
          return targetList.some(item => String(item).toLowerCase() === String(rowVal).toLowerCase());
        }
        return false;
      }

      // 2. Handle is_banned checks
      if (c.includes('is_banned = true')) return !!row.is_banned;
      if (c.includes('is_banned = false')) return !row.is_banned;
      if (c.includes('is_deleted = 1')) return Number(row.is_deleted) === 1;
      if (c.includes('is_deleted = 0')) return !row.is_deleted || Number(row.is_deleted) === 0;

      // 3. Handle LIKE / ILIKE: col ILIKE $1
      const likeMatch = c.match(/(?:lower\()?([a-zA-Z0-9_.]+)\)?\s+(?:I)?LIKE\s+(\$[0-9]+|'[^']*')/i);
      if (likeMatch) {
        let col = likeMatch[1].toLowerCase();
        if (col.includes('.')) col = col.split('.')[1];
        const valRaw = likeMatch[2];
        let search = '';
        if (valRaw.startsWith('$')) {
          const idx = parseInt(valRaw.slice(1), 10) - 1;
          search = (values[idx] || '').replace(/%/g, '').toLowerCase();
        } else {
          search = valRaw.slice(1, -1).replace(/%/g, '').toLowerCase();
        }
        const rowVal = String(row[col] || '').toLowerCase();
        return rowVal.includes(search);
      }

      // 4. Handle simple equality & inequality: col = $1 or lower(email) = $1 or id != $2
      const eqMatch = c.match(/(?:lower\()?(?:[a-zA-Z0-9_]+\.)?([a-zA-Z0-9_]+)\)?\s*(=|!=|<>)\s*(\$[0-9]+|'[^']*'|[0-9]+|true|false|NULL)/i);
      if (eqMatch) {
        const col = eqMatch[1].toLowerCase();
        const op = eqMatch[2];
        const valRaw = eqMatch[3];
        let targetVal;

        if (valRaw.startsWith('$')) {
          const idx = parseInt(valRaw.slice(1), 10) - 1;
          targetVal = values[idx];
        } else if (valRaw.startsWith("'") && valRaw.endsWith("'")) {
          targetVal = valRaw.slice(1, -1);
        } else if (valRaw.toUpperCase() === 'TRUE') {
          targetVal = true;
        } else if (valRaw.toUpperCase() === 'FALSE') {
          targetVal = false;
        } else if (valRaw.toUpperCase() === 'NULL') {
          targetVal = null;
        } else {
          targetVal = Number(valRaw);
        }

        const rowVal = row[col];

        if (targetVal === null) {
          return op === '=' ? rowVal == null : rowVal != null;
        }

        if (op === '=') {
          return String(rowVal).toLowerCase() === String(targetVal).toLowerCase();
        } else {
          return String(rowVal).toLowerCase() !== String(targetVal).toLowerCase();
        }
      }

      // 5. Status check
      const statusMatch = c.match(/status\s*=\s*['"]?([a-zA-Z0-9_]+)['"]?/i);
      if (statusMatch) {
        return String(row.status || '').toLowerCase() === statusMatch[1].toLowerCase();
      }

      return true;
    });
  }
}

const devDb = new DevDatabase();
module.exports = devDb;

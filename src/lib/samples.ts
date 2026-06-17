export const SAMPLE_SNIPPETS: Record<string, { code: string; language: string }> = {
  "SQL Injection": {
    language: "javascript",
    code: `async function getUser(id) {
  const query = \`SELECT * FROM users WHERE id = \${id}\`;
  const result = await db.query(query);
  return result[0];
}

app.get('/user/:id', async (req, res) => {
  const user = await getUser(req.params.id);
  res.json(user);
});`,
  },
  "React Hook": {
    language: "typescript",
    code: `import { useState, useEffect } from 'react';

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(\`/api/users/\${userId}\`)
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  return <div>{user?.name}</div>;
}`,
  },
  "Python Auth": {
    language: "python",
    code: `import hashlib

def create_user(username, password):
    hashed = hashlib.md5(password.encode()).hexdigest()
    db.execute(
        "INSERT INTO users VALUES (?, ?)",
        (username, hashed)
    )

def login(username, password):
    hashed = hashlib.md5(password.encode()).hexdigest()
    user = db.execute(
        f"SELECT * FROM users WHERE username='{username}' AND password='{hashed}'"
    ).fetchone()
    return user is not None`,
  },
  "Async/Await": {
    language: "javascript",
    code: `async function fetchAllUsers() {
  const ids = [1, 2, 3, 4, 5];
  const users = [];

  for (const id of ids) {
    const user = await fetch(\`/api/users/\${id}\`).then(r => r.json());
    users.push(user);
  }

  return users;
}`,
  },
}

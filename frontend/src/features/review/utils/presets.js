export const LANGUAGES = [
    { value: "javascript", label: "JavaScript", short: "JS" },
    { value: "typescript", label: "TypeScript", short: "TS" },
    { value: "python", label: "Python", short: "Python" },
    { value: "cpp", label: "C++", short: "C++" },
    { value: "java", label: "Java", short: "Java" },
    { value: "css", label: "CSS", short: "CSS" },
    { value: "html", label: "HTML", short: "HTML" },
    { value: "sql", label: "SQL", short: "SQL" },
];

export const STARTER_SNIPPETS = {
    javascript: `// Click "Run" for live output or "Analyze" for AI review
function sumArray(nums) {
  let sum = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
  }
  return sum;
}

console.log("Total:", sumArray([10, 20, 30]));`,

    typescript: `// TypeScript runs natively in the browser sandbox
function findLargest(nums: number[]): number {
  let maxVal: number = nums[0];
  for (const num of nums) {
    if (num > maxVal) maxVal = num;
  }
  return maxVal;
}

const values: number[] = [10, 324, 45, 90, 9808];
console.log("Largest element:", findLargest(values));`,

    python: `# Python 3.12 — Supports print() and input() via Terminal stdin
arr = [10, 324, 45, 90, 9808]
largest = max(arr)

print("Largest element:", largest)`,

    cpp: `// C++ (GCC 14) — Supports cout and cin via Terminal stdin
#include <iostream>
using namespace std;

int findLargest(int arr[], int n) {
    int maxVal = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
    }
    return maxVal;
}

int main() {
    int arr[] = {10, 324, 45, 90, 9808};
    int n = sizeof(arr) / sizeof(arr[0]);
    cout << "Largest element: " << findLargest(arr, n) << endl;
    return 0;
}`,

    java: `// Java (JDK 21) — Supports System.out and Scanner via Terminal stdin
public class Main {
    public static int findLargest(int[] arr) {
        int maxVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > maxVal) {
                maxVal = arr[i];
            }
        }
        return maxVal;
    }

    public static void main(String[] args) {
        int[] arr = {10, 324, 45, 90, 9808};
        System.out.println("Largest element: " + findLargest(arr));
    }
}`,

    sql: `-- SQLite Query Execution Example
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT,
  score INTEGER
);

INSERT INTO students VALUES (1, 'Aarav', 92), (2, 'Diya', 98), (3, 'Kabir', 85);

SELECT name, score
FROM students
ORDER BY score DESC;`,

    html: `<!-- Live HTML Preview & Console Capture -->
<div class="card">
  <h2>CodeReview Live Preview</h2>
  <p id="status">Click Run to render this HTML output!</p>
  <button onclick="document.getElementById('status').textContent = 'Interactive button clicked!'">
    Test Interaction
  </button>
</div>
<script>
  console.log("HTML rendered with", document.querySelectorAll("*").length, "elements");
</script>`,

    css: `/* Live CSS Preview — Click Run to see rendered styles */
.preview-card {
  font-family: system-ui, sans-serif;
  padding: 20px;
  border-radius: 14px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: #ffffff;
  box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
}

.preview-card h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.preview-card p {
  margin: 0;
  opacity: 0.9;
}`,
};

export const BUG_PRESETS = {
    javascript: [
        {
            name: "Loop Sum Bug (Beginner)",
            code: `// Beginner Logic Practice: Sum of Array Elements
function sumArray(nums) {
  let sum; // Oops! Forgot to initialize sum = 0
  for (let i = 0; i <= nums.length; i++) { // Off-by-one bug!
    sum = sum + nums[i];
  }
  return sum;
}

console.log(sumArray([10, 20, 30]));`,
        },
        {
            name: "Find Max Number (Beginner)",
            code: `// Beginner Logic Practice: Find Largest Number
function findMax(arr) {
  let max = 0; // What if all numbers in arr are negative?
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

console.log(findMax([-5, -2, -9]));`,
        },
        {
            name: "Closure Memory Leak",
            code: `// Buggy JavaScript Example
function fetchData() {
  var list = [];
  for (var i = 0; i < 10000; i++) {
    list.push(function() {
      return i; // Closure memory leak & var scope issue
    });
  }

  // Unhandled promise rejection
  fetch('https://api.example.com/data')
    .then(res => res.json())
    .then(data => console.log(data));
}`,
        },
        {
            name: "Callback Hell & Sync Loop",
            code: `// Nested callbacks & slow sync loops
const fs = require('fs');

function processLogs(dir) {
  fs.readdir(dir, (err, files) => {
    if (err) throw err;
    files.forEach(file => {
      fs.readFile(dir + '/' + file, 'utf-8', (err, data) => {
        const lines = data.split('\\n');
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes('ERROR')) {
            console.log("Found error inside: " + file);
          }
        }
      });
    });
  });
}`,
        },
    ],
    typescript: [
        {
            name: "Unsafe Any & Null Access",
            code: `// Unsafe typing & potential runtime crash
function getUserEmail(user: any): string {
  return user.profile.email.toLowerCase();
}

async function loadUsers() {
  const res = await fetch('/api/users');
  const data = await res.json();
  return data.map((u: any) => getUserEmail(u));
}`,
        },
    ],
    python: [
        {
            name: "SQL Injection & Close",
            code: `# Vulnerable to SQL Injection and poor file context
def get_user_data(user_id, db):
    # Vulnerable to SQL Injection via direct f-string formatting
    query = f"SELECT * FROM users WHERE id = '{user_id}'"
    cursor = db.execute(query)

    # Insecure file write without with context manager
    log_file = open("query_logs.txt", "a")
    log_file.write(f"Queried user: {user_id}\\n")
    log_file.close()

    return cursor.fetchall()`,
        },
        {
            name: "Mutable Defaults",
            code: `# Dangerous mutable default arguments & wrong exception handling
def append_to_list(element, target_list=[]):
    target_list.append(element)
    return target_list

def divide_numbers(a, b):
    try:
        return a / b
    except:
        # Bad practice: bare except and return None without warning
        return None`,
        },
    ],
    cpp: [
        {
            name: "Out of Bounds & Leak",
            code: `// Memory leaks and off-by-one out of bounds writes
#include <iostream>

void processNumbers() {
    int* array = new int[5]; // Allocated dynamically, never freed

    for (int i = 0; i <= 5; ++i) { // Bug: index 5 is out of bounds for size 5
        array[i] = i * 100;
    }

    std::cout << "Done writing array values" << std::endl;
}`,
        },
    ],
    java: [
        {
            name: "Resource Leak",
            code: `// Resource leak & null handling issues
import java.io.*;

public class ResourceLogger {
    public void writeLog(String path, String msg) {
        BufferedWriter writer = null;
        try {
            writer = new BufferedWriter(new FileWriter(path, true));
            writer.write(msg);
            // writer is never closed in a finally block! Resource leak
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}`,
        },
    ],
    css: [
        {
            name: "Fixed Layout & Hardcoding",
            code: `/* Bad practices: fixed pixel layouts, lack of variables, duplicate styles */
.main-card {
  width: 400px;
  height: 500px; /* Bad: height should be flexible */
  background-color: #ff0000; /* Bad: hardcoded color, use var */
  margin-left: 20px;
  float: left; /* Bad: outdated layout mechanism */
}

.main-card h2 {
  color: #ff0000; /* Duplicate color */
  font-size: 24px;
}`,
        },
    ],
    html: [
        {
            name: "Invalid Semantics",
            code: `<!-- Non-semantic structure, missing alt tags, inline styling -->
<div id="header" style="background: blue; padding: 20px;">
  <span class="title">My Awesome Code Reviewer</span>
</div>

<div id="content">
  <img src="logo.png"> <!-- Missing alt attribute -->
  <br><br>
  <a href="javascript:void(0)" onclick="doSomething()">Click Here</a> <!-- Bad link practice -->
</div>`,
        },
    ],
    sql: [
        {
            name: "Unindexed Select *",
            code: `SELECT *
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE LOWER(u.email) LIKE '%gmail.com'
ORDER BY o.created_at DESC;`,
        },
    ],
};

export function getLangShort(lang) {
    const found = LANGUAGES.find((item) => item.value === lang);
    return found ? found.short : (lang ? lang.toUpperCase() : "Code");
}

export function getCodePreview(codeStr) {
    if (!codeStr) return "Untitled snippet";
    const lines = codeStr.split("\n");
    let firstCodeLine = "";

    for (const line of lines) {
        const trimmed = line.trim();
        if (
            trimmed &&
            !trimmed.startsWith("//") &&
            !trimmed.startsWith("#") &&
            !trimmed.startsWith("/*") &&
            !trimmed.startsWith("*") &&
            !trimmed.startsWith("<!--")
        ) {
            firstCodeLine = trimmed;
            break;
        }
    }

    if (!firstCodeLine) {
        firstCodeLine = lines.find((line) => line.trim())?.trim() || "Untitled snippet";
    }

    return firstCodeLine.replace(/\s+/g, " ").slice(0, 50);
}

export function detectLanguageFromFilename(filename) {
    const ext = filename.split(".").pop()?.toLowerCase();
    const mapping = {
        js: "javascript",
        jsx: "javascript",
        mjs: "javascript",
        ts: "typescript",
        tsx: "typescript",
        py: "python",
        cpp: "cpp",
        cc: "cpp",
        cxx: "cpp",
        c: "cpp",
        h: "cpp",
        java: "java",
        css: "css",
        html: "html",
        htm: "html",
        sql: "sql",
    };
    return mapping[ext] || null;
}

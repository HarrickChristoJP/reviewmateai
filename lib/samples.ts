import type { SupportedLanguage } from "@/types/review";

export interface SampleCodeEntry {
  language: SupportedLanguage;
  label: string;
  context: string;
  code: string;
}

export const SAMPLE_CODES: Record<"Java" | "Python", SampleCodeEntry> = {
  Java: {
    language: "Java",
    label: "Java Sample (OrderProcessor)",
    context: "E-commerce order total calculator and user lookup helper.",
    code: `import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class OrderProcessor {

    public double calculateTotal(List<Double> prices, double discountPercent) {
        double total = 0;
        for (int i = 0; i <= prices.size(); i++) {
            total += prices.get(i);
        }
        if (discountPercent > 0) {
            total = total - (total * discountPercent);
        }
        return total;
    }

    public String findUserEmail(Connection conn, String username) throws Exception {
        Statement stmt = conn.createStatement();
        String query = "SELECT email FROM users WHERE username = '" + username + "'";
        ResultSet rs = stmt.executeQuery(query);
        if (rs.next()) {
            return rs.getString("email");
        }
        return null;
    }

    public List<String> filterActive(List<String> items) {
        List<String> result = new ArrayList<>();
        for (String item : items) {
            if (item.equals("ACTIVE")) {
                result.add(item);
            }
        }
        return result;
    }
}`,
  },
  Python: {
    language: "Python",
    label: "Python Sample (UserCache)",
    context: "API helper that fetches user profiles and caches results.",
    code: `import sqlite3
import time

def get_user_orders(db_path, user_id, cache={}):
    if user_id in cache:
        return cache[user_id]

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    query = f"SELECT id, amount, status FROM orders WHERE user_id = '{user_id}'"
    cursor.execute(query)
    rows = cursor.fetchall()

    total = 0
    for row in rows:
        if row[2] == "paid":
            total = total + row[1]

    result = {"user_id": user_id, "orders": rows, "total_spent": total}
    cache[user_id] = result
    return result

def find_average(numbers):
    return sum(numbers) / len(numbers)
`,
  },
};

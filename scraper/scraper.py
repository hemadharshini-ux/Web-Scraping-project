
import requests
import csv
import time
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urljoin

URL = "https://quotes.toscrape.com/"

OUTPUT = Path(__file__).resolve().parent.parent / "data" / "scraped_data.csv"

def scrape_data():

    all_quotes = []
    next_url = URL
    page = 1

    headers = {
        "User-Agent": "Mozilla/5.0 Educational Web Scraper"
    }

    print("Starting Web Scraping...")

    with requests.Session() as session:

        while next_url:

            print("Scraping page:", page)

            response = session.get(
                next_url,
                headers=headers,
                timeout=20
            )

            response.raise_for_status()

            soup = BeautifulSoup(
                response.text,
                "html.parser"
            )

            quotes = soup.find_all(
                "div", class_="quote"
            )

            for item in quotes:

                quote = item.find(
                    "span", class_="text"
                ).get_text(strip=True)

                author = item.find(
                    "small", class_="author"
                ).get_text(strip=True)

                tags = item.find_all(
                    "a", class_="tag"
                )

                tag_names = "|".join(
                    tag.get_text(strip=True)
                    for tag in tags
                )

                all_quotes.append({
                    "quote": quote,
                    "author": author,
                    "tags": tag_names
                })

            next_button = soup.select_one(
                "li.next a"
            )

            if next_button:
                next_url = urljoin(
                    next_url,
                    next_button["href"]
                )
            else:
                next_url = None

            page += 1

            if next_url:
                time.sleep(1)

    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        OUTPUT,
        "w",
        newline="",
        encoding="utf-8-sig"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=["quote", "author", "tags"]
        )

        writer.writeheader()
        writer.writerows(all_quotes)

    print("----------------------------")
    print("Scraping Completed!")
    print("Total Records:", len(all_quotes))
    print("CSV saved successfully!")
    print(OUTPUT)


if __name__ == "__main__":

    try:
        scrape_data()

    except requests.RequestException as error:
        print("Error:", error)

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

driver = webdriver.Firefox()

try:
    driver.get("http://localhost:4200")

    wait = WebDriverWait(driver, 10)

    # Cliquer sur "Connexion"
    connexion_link = wait.until(EC.element_to_be_clickable((By.LINK_TEXT, "Connexion")))
    connexion_link.click()

    # Attendre page login
    wait.until(EC.url_contains("/login"))

    # Remplir email et mot de passe
    email_input = wait.until(EC.presence_of_element_located((By.ID, "email")))
    email_input.send_keys("client@gmail.com")

    password_input = driver.find_element(By.ID, "password")
    password_input.send_keys("password")

    # Cliquer sur "Se connecter"
    submit_button = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[normalize-space()='Se connecter']")))
    submit_button.click()

    # Optionnel : attendre que la page change (ex: url ou un élément)
    wait.until(EC.url_changes("http://localhost:4200/login"))

    print("Connexion réussie, test Selenium OK.")

except Exception as e:
    print("Erreur Selenium :", e)

finally:
    driver.quit()

from selenium import webdriver
from selenium.webdriver.common.by import By
from time import sleep

site = 'https://isaiasbrito189.github.io/estoque-maipe/'


# Abrir o navegador e o site
driver = webdriver.Chrome()
driver.get(site)
sleep(2)

# Procurando os campos de usuário e senha e escrevendo neles
usuario = driver.find_element(By.XPATH, '//*[@id="usuario"]')
usuario.send_keys('aluno')
sleep(1)

senha = driver.find_element(By.XPATH, '//*[@id="senha"]')
senha.send_keys('maipe2026')
sleep(1)

# Procurando o botão Entrar e clicando
botao_entrar = driver.find_element(By.XPATH, '//*[@id="btn-entrar"]')
botao_entrar.click()
sleep(2)

# Lendo um texto da tela
total = driver.find_element(By.XPATH, '//*[@id="ind-total"]').text
print('Produtos cadastrados:', total)

input('')

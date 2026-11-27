from selenium import webdriver
from selenium.webdriver.common.by import By
from time import sleep
import pandas as pd
from pathlib import Path

site = 'https://SEU-USUARIO.github.io/estoque-maipe/'
pasta = Path(__file__).parent  # pasta onde este script está


# Lendo a planilha com os produtos
planilha = pd.read_excel(pasta / 'planilhas' / 'novos_produtos.xlsx', dtype=str).fillna('')

# Abrir o navegador e fazer login
driver = webdriver.Chrome()
driver.get(site)
sleep(2)

driver.find_element(By.XPATH, '//*[@id="usuario"]').send_keys('aluno')
driver.find_element(By.XPATH, '//*[@id="senha"]').send_keys('maipe2026')
driver.find_element(By.XPATH, '//*[@id="btn-entrar"]').click()
sleep(2)

# Para cada linha da planilha, preencher o formulário de cadastro
for i, produto in planilha.iterrows():
    driver.get(site + 'cadastro.html')
    sleep(1)

    driver.find_element(By.XPATH, '//*[@id="codigo"]').send_keys(produto['codigo'])
    driver.find_element(By.XPATH, '//*[@id="nome"]').send_keys(produto['nome'])
    driver.find_element(By.XPATH, '//*[@id="fornecedor"]').send_keys(produto['fornecedor'])
    driver.find_element(By.XPATH, '//*[@id="quantidade"]').send_keys(produto['quantidade'])
    driver.find_element(By.XPATH, '//*[@id="preco"]').send_keys(produto['preco'])
    driver.find_element(By.XPATH, '//*[@id="validade"]').send_keys(produto['validade'])

    # Escolhendo a categoria na lista
    driver.find_element(By.XPATH, f'//*[@id="categoria"]/option[text()="{produto["categoria"]}"]').click()

    # Marcando a unidade (un, cx ou kg)
    driver.find_element(By.XPATH, f'//*[@id="unidade-{produto["unidade"]}"]').click()

    # Marcando a caixa "perecível" só se na planilha estiver "Sim"
    if produto['perecivel'] == 'Sim':
        driver.find_element(By.XPATH, '//*[@id="perecivel"]').click()

    # Clicando em Salvar e lendo a mensagem do site
    driver.find_element(By.XPATH, '//*[@id="btn-salvar"]').click()
    sleep(2)

    mensagem = driver.find_element(By.XPATH, '//*[@id="mensagem"]').text
    print(mensagem)

# Indo para a página de estoque para conferir
driver.get(site + 'estoque.html')

input('')

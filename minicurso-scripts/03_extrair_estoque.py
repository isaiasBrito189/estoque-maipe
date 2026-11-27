from selenium import webdriver
from selenium.webdriver.common.by import By
from time import sleep
import pandas as pd
from pathlib import Path

site = 'https://SEU-USUARIO.github.io/estoque-maipe/'
pasta = Path(__file__).parent  # pasta onde este script está


# Abrir o navegador e fazer login
driver = webdriver.Chrome()
driver.get(site)
sleep(2)

driver.find_element(By.XPATH, '//*[@id="usuario"]').send_keys('aluno')
driver.find_element(By.XPATH, '//*[@id="senha"]').send_keys('maipe2026')
driver.find_element(By.XPATH, '//*[@id="btn-entrar"]').click()
sleep(2)

# Indo para a página de estoque
driver.get(site + 'estoque.html')
sleep(2)

produtos = []

# Repetir até chegar na última página
while True:
    # Pegando todas as linhas da tabela
    linhas = driver.find_elements(By.XPATH, '//*[@id="corpo-tabela"]/tr')

    for linha in linhas:
        colunas = linha.find_elements(By.TAG_NAME, 'td')
        produtos.append([coluna.text for coluna in colunas])

    # Se o botão "Próxima" estiver desativado, é a última página
    botao_proxima = driver.find_element(By.XPATH, '//*[@id="btn-proxima"]')
    if not botao_proxima.is_enabled():
        break

    botao_proxima.click()
    sleep(1)

# Salvando tudo em uma planilha
colunas = ['ID', 'Código', 'Produto', 'Categoria', 'Quantidade', 'Unidade', 'Preço', 'Fornecedor', 'Validade', 'Status']
tabela = pd.DataFrame(produtos, columns=colunas)
tabela.to_excel(pasta / 'estoque_extraido.xlsx', index=False)

print(len(produtos), 'produtos salvos em estoque_extraido.xlsx')

input('')

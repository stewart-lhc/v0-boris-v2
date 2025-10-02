#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import json
import re

def fix_spanish_encoding(input_file, output_file):
    """
    修复西班牙语 JSON 文件中的编码问题
    """
    # 读取原始文件
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()

    # 修复常见的西班牙语字符编码错误
    # 这些替换基于观察到的乱码模式
    replacements = {
        'gr�fica': 'gráfica',
        'gr�ficos': 'gráficos',
        'gr�ficas': 'gráficas',
        '�Qu�': '¿Qué',
        '�C�mo': '¿Cómo',
        '�': 'á',  # 默认替换（但可能不准确）
        'eval�a': 'evalúa',
        'trav�s': 'través',
        'm�tricas': 'métricas',
        'm�trica': 'métrica',
        'n�cleos': 'núcleos',
        'n�cleo': 'núcleo',
        'r�pidas': 'rápidas',
        'r�pido': 'rápido',
        'r�pida': 'rápida',
        'm�s': 'más',
        'precisi�n': 'precisión',
        'n�tida': 'nítida',
        'Despl�zate': 'Desplázate',
        'm�n': 'mín',
        'm�x': 'máx',
        'an�nimos': 'anónimos',
        'an�nimo': 'anónimo',
        'c�mara': 'cámara',
        'volum�trico': 'volumétrico',
        'volum�trica': 'volumétrica',
        'estad�sticas': 'estadísticas',
        'estad�stica': 'estadística',
        'p�xel': 'píxel',
        'p�xeles': 'píxeles',
        'matem�ticas': 'matemáticas',
        'matem�tica': 'matemática',
        'simult�neamente': 'simultáneamente',
        'aceleraci�n': 'aceleración',
        '�ltima': 'última',
        '�ltimo': 'último',
        'configuraci�n': 'configuración',
        'resoluci�n': 'resolución',
        'aplicaci�n': 'aplicación',
        'aplicaciones': 'aplicaciones',
        'informaci�n': 'información',
        'vers�on': 'versión',
        'creaci�n': 'creación',
        'optimizaci�n': 'optimización',
        'descripci�n': 'descripción',
        'compilaci�n': 'compilación',
        'soluci�n': 'solución',
        'reducci�n': 'reducción',
        'comparaci�n': 'comparación',
        'instalaci�n': 'instalación',
        'visualizaci�n': 'visualización',
        'navegaci�n': 'navegación',
        'operaci�n': 'operación',
        'proporci�n': 'proporción',
        'tambi�n': 'también',
        'adem�s': 'además',
        'com�n': 'común',
        'comunes': 'comunes',
        's�': 'sí',
        'env�o': 'envío',
        'env�a': 'envía',
        't�': 'tú',
        'est�': 'está',
        'est�n': 'están',
        'ser�': 'será',
        'deber�a': 'debería',
        'podr�a': 'podría',
        'renderizaci�n': 'renderización',
        'generaci�n': 'generación',
        'ejecuci�n': 'ejecución',
        'exportaci�n': 'exportación',
        'integraci�n': 'integración',
    }

    # 按照从长到短的顺序进行替换，避免部分匹配
    sorted_replacements = sorted(replacements.items(), key=lambda x: len(x[0]), reverse=True)

    for old, new in sorted_replacements:
        content = content.replace(old, new)

    # 保存修复后的文件
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"已修复文件: {input_file} -> {output_file}")

    # 验证JSON格式是否正确
    try:
        with open(output_file, 'r', encoding='utf-8') as f:
            json.load(f)
        print("✓ JSON 格式验证通过")
    except json.JSONDecodeError as e:
        print(f"✗ JSON 格式错误: {e}")

if __name__ == "__main__":
    fix_spanish_encoding('messages/es.json', 'messages/es.json.fixed')
    print("\n请检查 es.json.fixed 文件，确认无误后替换原文件")

.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara149 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara149 demo

grafico:
	./bin/ara149 grafico assets/grafico.svg

serve:
	./bin/ara149 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara149 grafico /tmp/ara149-grafico-check.svg
	diff assets/grafico.svg /tmp/ara149-grafico-check.svg
	./bin/ara149 demo > /dev/null
	./bin/ara149 analisar exemplo/caso.json > /dev/null

clean:
	rm -rf node_modules dist

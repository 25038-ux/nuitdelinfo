# make -C docs   → renders diagrams, deck PDF
DIAGRAMS := $(patsubst %.mmd,%.svg,$(wildcard diagrams/*.mmd))
all: $(DIAGRAMS) deck.pdf
diagrams/%.svg: diagrams/%.mmd ; mmdc -i $< -o $@ -b transparent
deck.pdf: deck.md $(DIAGRAMS) ; marp deck.md --pdf --allow-local-files -o $@
.PHONY: all

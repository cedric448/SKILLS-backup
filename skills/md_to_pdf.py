import re
import os
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register Chinese Font
# Try to find a suitable font
font_name = 'Helvetica' # Fallback
possible_fonts = [
    "/System/Library/Fonts/STHeiti Light.ttc",
    "/System/Library/Fonts/PingFang.ttc",
    "/System/Library/Fonts/PingFang SC.ttc"
]

for path in possible_fonts:
    if os.path.exists(path):
        try:
            # For TTC, we need to specify index. 
            # STHeiti Light.ttc usually has the font at index 0
            pdfmetrics.registerFont(TTFont('ChineseFont', path, subfontIndex=0))
            font_name = 'ChineseFont'
            print(f"Using font: {path}")
            break
        except Exception as e:
            print(f"Failed to load {path}: {e}")

if font_name == 'Helvetica':
    print("Warning: No Chinese font found. Output may be garbled.")

styles = getSampleStyleSheet()
# Create custom styles
styles.add(ParagraphStyle(name='ChineseNormal', parent=styles['Normal'], fontName=font_name, fontSize=10, leading=14))
styles.add(ParagraphStyle(name='ChineseTitle', parent=styles['Title'], fontName=font_name, fontSize=18, leading=22, spaceAfter=20))
styles.add(ParagraphStyle(name='ChineseHeading', parent=styles['Heading2'], fontName=font_name, fontSize=14, leading=18, spaceBefore=10, spaceAfter=10))
styles.add(ParagraphStyle(name='ChineseList', parent=styles['Normal'], fontName=font_name, fontSize=10, leading=14, leftIndent=20))

def parse_markdown(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    story = []
    current_table_data = []
    
    for line in lines:
        line = line.strip()
        if not line:
            if current_table_data:
                # Add table
                # Estimate widths or let it auto-size (requires flowables)
                # We fix widths for simplicity: Category, Recommendation, Rationale
                t = Table(current_table_data, colWidths=[60, 150, 250])
                t.setStyle(TableStyle([
                    ('FONTNAME', (0,0), (-1,-1), font_name),
                    ('GRID', (0,0), (-1,-1), 1, colors.black),
                    ('BACKGROUND', (0,0), (-1,0), colors.lightgrey),
                    ('VALIGN', (0,0), (-1,-1), 'TOP'),
                    ('ALIGN', (0,0), (-1,-1), 'LEFT'),
                ]))
                story.append(t)
                story.append(Spacer(1, 12))
                current_table_data = []
            continue

        # Convert **text** to <b>text</b> for reportlab
        line_html = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', line)
        # Handle links roughly (remove url or keep text)
        line_html = re.sub(r'\[(.*?)\]\(.*?\)', r'\1', line_html)

        if line.startswith('# '):
            story.append(Paragraph(line_html[2:], styles['ChineseTitle']))
        elif line.startswith('## '):
            story.append(Paragraph(line_html[3:], styles['ChineseHeading']))
        elif line.startswith('* '):
            # List item
            story.append(Paragraph('• ' + line_html[2:], styles['ChineseList']))
        elif line.startswith('1. '):
             # Ordered List item
            story.append(Paragraph(line_html, styles['ChineseList']))
        elif line.startswith('|'):
            # Table row
            # Remove leading/trailing |
            content = line.strip('|')
            cells = [c.strip() for c in content.split('|')]
            if '---' in cells[0]: # Skip separator line
                continue
            
            # Wrap cells in Paragraphs for wrapping
            row_cells = [Paragraph(cell, styles['ChineseNormal']) for cell in cells]
            current_table_data.append(row_cells)
        else:
            story.append(Paragraph(line_html, styles['ChineseNormal']))

    # Check if table pending
    if current_table_data:
        t = Table(current_table_data, colWidths=[60, 150, 250])
        t.setStyle(TableStyle([
            ('FONTNAME', (0,0), (-1,-1), font_name),
            ('GRID', (0,0), (-1,-1), 1, colors.black),
            ('BACKGROUND', (0,0), (-1,0), colors.lightgrey),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ]))
        story.append(t)
    
    return story

import sys

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python md_to_pdf.py <input.md>")
        sys.exit(1)

    input_file = sys.argv[1]
    if not input_file.endswith('.md'):
        print("Input file must be a markdown file (.md)")
        sys.exit(1)

    output_file = input_file.replace('.md', '.pdf')
    
    doc = SimpleDocTemplate(output_file, pagesize=A4)
    story = parse_markdown(input_file)
    doc.build(story)
    print(f"PDF generated: {output_file}")

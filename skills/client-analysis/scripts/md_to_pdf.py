import sys
import os

try:
    import markdown
    from xhtml2pdf import pisa
except ImportError:
    print("Error: Missing required libraries. Please install them using:")
    print("pip install markdown xhtml2pdf")
    sys.exit(1)

def convert_html_to_pdf(source_html, output_filename):
    result_file = open(output_filename, "w+b")

    pisa_status = pisa.CreatePDF(
            source_html,                # the HTML to convert
            dest=result_file)           # file handle to recieve result

    result_file.close()                 # close output file

    return pisa_status.err

def main():
    if len(sys.argv) != 3:
        print("Usage: python md_to_pdf.py <input.md> <output.pdf>")
        sys.exit(1)

    input_file = sys.argv[1]
    output_file = sys.argv[2]

    try:
        with open(input_file, "r", encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        print(f"Error: Input file '{input_file}' not found.")
        sys.exit(1)

    html = markdown.markdown(text, extensions=['tables', 'fenced_code'])
    
    # Add some basic styling for better PDF output, including CJK font support if possible
    # Note: xhtml2pdf has limited CJK support without specific font configuration.
    # For now, we will use a basic style.
    html = f"""
    <html>
    <head>
    <meta charset="UTF-8">
    <style>
        @page {{
            size: A4;
            margin: 2cm;
            @frame footer_frame {{           /* Static Frame */
                -pdf-frame-content: footer_content;
                bottom: 1cm;
                margin-left: 1cm;
                margin-right: 1cm;
                height: 1cm;
            }}
        }}
        body {{ 
            font-family: sans-serif; 
            line-height: 1.6;
            font-size: 12pt;
        }}
        h1, h2, h3 {{ color: #0052D9; }} /* Tencent Blue */
        h1 {{ border-bottom: 2px solid #0052D9; padding-bottom: 10px; }}
        table {{ border-collapse: collapse; width: 100%; margin: 20px 0; }}
        th, td {{ border: 1px solid #ddd; padding: 12px; text-align: left; }}
        th {{ background-color: #f2f2f2; color: #333; font-weight: bold; }}
        code {{ background-color: #f4f4f4; padding: 2px 5px; border-radius: 3px; font-family: monospace; }}
        pre {{ background-color: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }}
        blockquote {{ border-left: 4px solid #0052D9; margin: 0; padding-left: 20px; color: #666; }}
    </style>
    </head>
    <body>
    {html}
    <div id="footer_content" style="text-align:center;">
        Page <pdf:pagenumber>
    </div>
    </body>
    </html>
    """

    if convert_html_to_pdf(html, output_file):
        print("Error converting PDF")
        sys.exit(1)
    else:
        print(f"Successfully created PDF: {output_file}")

if __name__ == "__main__":
    main()

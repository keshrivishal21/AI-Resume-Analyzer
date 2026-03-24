package vishal.project.backend.utils;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

import java.io.InputStream;

public class FileParser {
    public static String parsePDF(InputStream inputStream) {
        try (PDDocument document = PDDocument.load(inputStream)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        } catch (Exception e) {
            throw new RuntimeException("Error parsing PDF");
        }
    }

    public static String parseDOCX(InputStream inputStream) {
        try (XWPFDocument doc = new XWPFDocument(inputStream)) {
            return doc.getParagraphs()
                    .stream()
                    .map(p -> p.getText())
                    .reduce("", (a, b) -> a + "\n" + b);
        } catch (Exception e) {
            throw new RuntimeException("Error parsing DOCX");
        }
    }
}

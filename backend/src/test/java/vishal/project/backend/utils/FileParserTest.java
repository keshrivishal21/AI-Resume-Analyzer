package vishal.project.backend.utils;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;

class FileParserTest {

    @Test
    void parsesDocxContent() throws Exception {
        byte[] docxBytes;

        try (XWPFDocument document = new XWPFDocument();
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            XWPFParagraph first = document.createParagraph();
            first.createRun().setText("Hello Vishal");

            XWPFParagraph second = document.createParagraph();
            second.createRun().setText("Java Developer");

            document.write(outputStream);
            docxBytes = outputStream.toByteArray();
        }

        String parsed = FileParser.parseDOCX(new ByteArrayInputStream(docxBytes));

        assertThat(parsed).contains("Hello Vishal");
        assertThat(parsed).contains("Java Developer");
    }
}

package lab.machines;

public final class MultifunctionMachine implements Printer, Scanner, Fax {
    public String print(String document) {

        return "Printed: " + document;
    }

    public String scan(String document) {

        return "Scanned: " + document;
    }

    public String fax(String document) {

        return "Faxed: " + document;
    }
}

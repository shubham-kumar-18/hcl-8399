package lab;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import lab.birds.Bird;
import lab.birds.FlyingBird;
import lab.birds.Penguin;
import lab.birds.Sparrow;
import lab.machines.BasicPrinter;
import lab.machines.Fax;
import lab.machines.MultifunctionMachine;
import lab.machines.Printer;
import lab.machines.Scanner;
import lab.registration.Notifier;
import lab.registration.UserRepository;
import lab.registration.UserService;
import lab.registration.Validator;
import lab.shipping.ExpressShipping;
import lab.shipping.ShippingCalculator;
import lab.shipping.ShippingRule;
import lab.shipping.StandardShipping;

public final class LabTest {
    public static void main(String[] args) {
        testRegistration();
        testShipping();
        testBirds();
        testMachines();
        System.out.println("All four SOLID lab tasks passed.");
    }

    private static void testRegistration() {
        UserRepository repository = new UserRepository();
        List<String> notifications = new ArrayList<>();
        Notifier fakeNotifier = email -> {
            require(repository.exists(email), "Save must precede notification");
            notifications.add(email);
        };
        UserService service = new UserService(new Validator(), repository, fakeNotifier);
        String email = "student@example.com";
        service.register(email, "sample-password");
        expectInvalid(() -> service.register("invalid-email", "sample-password"));
        expectInvalid(() -> service.register("other@example.com", " "));
        expectInvalid(() -> service.register(email, "sample-password"));
        require(!repository.exists("invalid-email"), "Invalid email was saved");
        require(!repository.exists("other@example.com"), "Invalid password passed validation");
        require(notifications.equals(List.of(email)), "Expected exactly one notification");

        List<String> smsMessages = new ArrayList<>();
        Notifier newChannel = recipient -> smsMessages.add("SMS for " + recipient);
        new UserService(new Validator(), new UserRepository(), newChannel)
                .register(email, "sample-password");
        require(smsMessages.equals(List.of("SMS for " + email)), "New channel was not called");
    }

    private static void testShipping() {
        ShippingCalculator calculator = new ShippingCalculator();
        BigDecimal subtotal = new BigDecimal("600.00");
        require(calculator.calculate(subtotal, new StandardShipping()).equals(new BigDecimal("50.00")),
                "Incorrect standard shipping");
        require(calculator.calculate(subtotal, new ExpressShipping()).equals(new BigDecimal("120.00")),
                "Incorrect express shipping");
        ShippingRule pickup = amount -> BigDecimal.ZERO;
        require(calculator.calculate(subtotal, pickup).equals(BigDecimal.ZERO), "Pickup rule failed");
    }

    private static void testBirds() {
        FlyingBird sparrow = new Sparrow();
        for (Bird bird : List.<Bird>of(sparrow, new Penguin())) {
            require(bird.eat().contains("eats"), "Bird should be able to eat");
        }
        require(sparrow.fly().equals("Sparrow flies"), "Sparrow should fly");
    }

    private static void testMachines() {
        MultifunctionMachine machine = new MultifunctionMachine();
        for (Printer printer : List.<Printer>of(new BasicPrinter(), machine)) {
            require(printer.print("report").equals("Printed: report"), "Printer failed");
        }
        Scanner scanner = machine;
        Fax fax = machine;
        require(scanner.scan("report").equals("Scanned: report"), "Scanner failed");
        require(fax.fax("report").equals("Faxed: report"), "Fax failed");
    }

    private static void expectInvalid(Runnable action) {
        try {
            action.run();
        } catch (IllegalArgumentException expected) {
            return;
        }
        throw new AssertionError("Expected registration to be rejected");
    }

    private static void require(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError(message);
        }
    }
}

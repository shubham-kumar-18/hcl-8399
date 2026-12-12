package lab.registration;

public final class EmailNotifier implements Notifier {
    @Override
    public void registrationCompleted(String email) {

        System.out.println("Simulated welcome email to " + email);
    }
}

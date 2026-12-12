package lab.registration;

@FunctionalInterface
public interface Notifier {
    void registrationCompleted(String email);
}

package lab.registration;

import java.util.Objects;

public final class UserService {
    private final Validator validator;
    private final UserRepository repository;
    private final Notifier notifier;

    public UserService(Validator validator, UserRepository repository, Notifier notifier) {
        this.validator = Objects.requireNonNull(validator);
        this.repository = Objects.requireNonNull(repository);
        this.notifier = Objects.requireNonNull(notifier);
    }

    public void register(String email, String password) {
        validator.validate(email, password);
        repository.save(email);
        notifier.registrationCompleted(email);
    }
}

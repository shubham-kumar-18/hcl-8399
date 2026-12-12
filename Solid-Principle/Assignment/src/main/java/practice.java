public class practice {
    int id;
    String name;

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    private practice(){
        System.out.println("practice constructor");
    }
    public static practice getInstance(){
        return new practice();
    }
    public static void  main(String[] args){
        practice practice = new practice();
        practice.setId(1);
        practice.setName("practice");
        System.out.println(practice.getName());
        System.out.println(practice.getId());
    }


}

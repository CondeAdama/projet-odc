package gn.sanana.gestionrh.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ConnexionReponseDTO {
    private String token;
    private String type = "Bearer";
    private String username;

    public ConnexionReponseDTO(String token, String username) {
        this.token = token;
        this.username = username;
    }
}